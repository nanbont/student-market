import { Listing } from '../models/Listing.js';
import { User } from '../models/User.js';
import {
  Reservation,
  SELLER_CONFIRM_WINDOW_MS,
  FREE_CANCEL_WINDOW_MS,
} from '../models/Reservation.js';
import { AppError } from '../utils/AppError.js';
import { serviceFeeCents } from '../utils/money.js';
import { holdFunds, releaseFunds, refundFunds } from './payment.service.js';

const PRICE_FIELD = { sell: 'priceCents', rent: 'pricePerDayCents', sublet: 'rentPerMonthCents' };

const notFound = () => new AppError(404, 'RESERVATION_NOT_FOUND', 'Reservation not found');

function expireIfStale(reservation) {
  if (
    reservation.status === 'pending_seller' &&
    reservation.sellerConfirmBy.getTime() < Date.now()
  ) {
    reservation.status = 'expired';
  }
  return reservation;
}

async function returnListingToSale(listingId) {
  await Listing.updateOne({ _id: listingId, status: 'reserved' }, { status: 'live' });
}

export async function createReservation(buyer, listingId, { pickupAt }) {
  const listing = await Listing.findById(listingId);
  if (!listing || listing.status !== 'live') {
    throw new AppError(404, 'LISTING_NOT_AVAILABLE', 'This listing is not available to reserve');
  }
  if (listing.owner.equals(buyer._id)) {
    throw new AppError(400, 'OWN_LISTING', 'You cannot reserve your own listing');
  }
  const pickupDate = new Date(pickupAt);
  if (Number.isNaN(pickupDate.getTime()) || pickupDate.getTime() <= Date.now()) {
    throw new AppError(400, 'INVALID_PICKUP_TIME', 'Choose a pickup time in the future');
  }
  if (!listing.pickupSpotId) {
    throw new AppError(400, 'NO_PICKUP_SPOT', 'This listing has no pickup spot set');
  }

  const priceCents = listing[PRICE_FIELD[listing.type]] ?? 0;
  const feeCents = serviceFeeCents(priceCents);
  const totalCents = priceCents + feeCents;

  const hold = await holdFunds({
    amountCents: totalCents,
    description: `Reservation for ${listing.title}`,
  });

  const reservation = await Reservation.create({
    listing: listing._id,
    buyer: buyer._id,
    seller: listing.owner,
    priceCents,
    feeCents,
    totalCents,
    pickupSpotId: listing.pickupSpotId,
    pickupAt: pickupDate,
    sellerConfirmBy: new Date(Date.now() + SELLER_CONFIRM_WINDOW_MS),
    paymentHold: hold,
  });

  listing.status = 'reserved';
  await listing.save();

  return reservation;
}

const populateParties = (query) =>
  query.populate('listing', 'title photos type').populate('buyer seller', 'name');

export async function listMyReservations(user) {
  const [asBuyer, asSeller] = await Promise.all([
    populateParties(Reservation.find({ buyer: user._id })).sort({ createdAt: -1 }),
    populateParties(Reservation.find({ seller: user._id })).sort({ createdAt: -1 }),
  ]);
  for (const reservation of [...asBuyer, ...asSeller]) expireIfStale(reservation);
  return { asBuyer, asSeller };
}

export async function getReservation(user, id) {
  const reservation = await Reservation.findById(id);
  if (!reservation) throw notFound();
  const isParty = reservation.buyer.equals(user._id) || reservation.seller.equals(user._id);
  if (!isParty) throw notFound();
  expireIfStale(reservation);
  return reservation;
}

export async function confirmBySeller(user, id) {
  const reservation = await getReservation(user, id);
  if (!reservation.seller.equals(user._id)) {
    throw new AppError(403, 'FORBIDDEN', 'Only the seller can confirm this reservation');
  }
  if (reservation.status !== 'pending_seller') {
    throw new AppError(409, 'RESERVATION_NOT_PENDING', 'This reservation is no longer pending');
  }
  reservation.status = 'confirmed';
  reservation.confirmedAt = new Date();
  await reservation.save();
  return reservation;
}

export async function cancelReservation(user, id, reason) {
  const reservation = await getReservation(user, id);
  const isBuyer = reservation.buyer.equals(user._id);
  const isSeller = reservation.seller.equals(user._id);
  if (!isBuyer && !isSeller) {
    throw new AppError(403, 'FORBIDDEN', 'You are not part of this reservation');
  }
  if (!['pending_seller', 'confirmed'].includes(reservation.status)) {
    throw new AppError(409, 'RESERVATION_NOT_CANCELABLE', 'This reservation cannot be canceled');
  }
  if (isBuyer && reservation.pickupAt.getTime() - Date.now() < FREE_CANCEL_WINDOW_MS) {
    throw new AppError(
      409,
      'CANCEL_WINDOW_PASSED',
      'Cancellation is only free until 2 hours before the pickup',
    );
  }

  await refundFunds(reservation.paymentHold);
  reservation.status = 'canceled';
  reservation.canceledAt = new Date();
  reservation.canceledBy = isBuyer ? 'buyer' : 'seller';
  reservation.cancelReason = reason;
  await reservation.save();
  await returnListingToSale(reservation.listing);
  return reservation;
}

export async function confirmPickup(user, id, { code }) {
  const reservation = await getReservation(user, id);
  if (!reservation.buyer.equals(user._id)) {
    throw new AppError(403, 'FORBIDDEN', 'Only the buyer can confirm pickup');
  }
  if (reservation.status !== 'confirmed') {
    throw new AppError(409, 'RESERVATION_NOT_READY', 'This reservation is not ready for pickup');
  }
  if (code !== undefined && code !== reservation.pickupCode) {
    throw new AppError(400, 'WRONG_CODE', 'That code does not match');
  }

  await releaseFunds(reservation.paymentHold);
  reservation.status = 'picked_up';
  reservation.pickedUpAt = new Date();
  await reservation.save();
  await Listing.updateOne({ _id: reservation.listing }, { status: 'sold' });
  return reservation;
}

export async function reportSellerNoShow(user, id) {
  const reservation = await getReservation(user, id);
  if (!reservation.buyer.equals(user._id)) {
    throw new AppError(403, 'FORBIDDEN', 'Only the buyer can report this');
  }
  if (reservation.status !== 'confirmed') {
    throw new AppError(409, 'RESERVATION_NOT_READY', 'This reservation is not ready for pickup');
  }

  await refundFunds(reservation.paymentHold);
  reservation.status = 'seller_no_show';
  await reservation.save();
  await returnListingToSale(reservation.listing);
  await User.updateOne({ _id: reservation.seller }, { $inc: { 'trust.warnings': 1 } });
  return reservation;
}

export async function confirmBySellerCode(user, id, { code }) {
  const reservation = await getReservation(user, id);
  if (!reservation.seller.equals(user._id)) {
    throw new AppError(403, 'FORBIDDEN', 'Only the seller can do this');
  }
  if (reservation.status !== 'confirmed') {
    throw new AppError(409, 'RESERVATION_NOT_READY', 'This reservation is not ready for pickup');
  }
  if (code !== reservation.pickupCode) {
    throw new AppError(400, 'WRONG_CODE', 'That code does not match');
  }

  await releaseFunds(reservation.paymentHold);
  reservation.status = 'picked_up';
  reservation.pickedUpAt = new Date();
  await reservation.save();
  await Listing.updateOne({ _id: reservation.listing }, { status: 'sold' });
  return reservation;
}

export async function reportBuyerNoShow(user, id) {
  const reservation = await getReservation(user, id);
  if (!reservation.seller.equals(user._id)) {
    throw new AppError(403, 'FORBIDDEN', 'Only the seller can report this');
  }
  if (reservation.status !== 'confirmed') {
    throw new AppError(409, 'RESERVATION_NOT_READY', 'This reservation is not ready for pickup');
  }

  reservation.status = 'buyer_no_show';
  await reservation.save();
  return reservation;
}
