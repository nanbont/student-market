import { Listing } from '../models/Listing.js';
import { Booking, OWNER_RESPOND_WINDOW_MS } from '../models/Booking.js';
import { AppError } from '../utils/AppError.js';
import { serviceFeeCents } from '../utils/money.js';
import { holdFunds, releaseFunds, refundFunds } from './payment.service.js';

const notFound = () => new AppError(404, 'BOOKING_NOT_FOUND', 'Booking request not found');

function msPerDay() {
  return 24 * 60 * 60 * 1000;
}

function rentCentsFor(listing, startDate, endDate) {
  if (listing.type === 'sublet') return listing.rentPerMonthCents ?? 0;
  const days = Math.max(1, Math.ceil((endDate - startDate) / msPerDay()));
  return (listing.pricePerDayCents ?? 0) * days;
}

function expireIfStale(booking) {
  if (booking.status === 'pending_owner' && booking.ownerRespondBy.getTime() < Date.now()) {
    booking.status = 'expired';
  }
  return booking;
}

export async function createBookingRequest(student, listingId, { startDate, endDate, message }) {
  const listing = await Listing.findById(listingId);
  if (!listing || listing.status !== 'live') {
    throw new AppError(404, 'LISTING_NOT_AVAILABLE', 'This listing is not available to book');
  }
  if (!['rent', 'sublet'].includes(listing.type)) {
    throw new AppError(400, 'NOT_BOOKABLE', 'This listing is not a rental or sublet');
  }
  if (listing.owner.equals(student._id)) {
    throw new AppError(400, 'OWN_LISTING', 'You cannot book your own listing');
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    throw new AppError(400, 'INVALID_DATES', 'Choose a valid date range');
  }
  if (start.getTime() <= Date.now()) {
    throw new AppError(400, 'INVALID_DATES', 'Choose a start date in the future');
  }

  const overlapping = await Booking.exists({
    listing: listing._id,
    status: { $in: ['accepted', 'active', 'completed'] },
    startDate: { $lt: end },
    endDate: { $gt: start },
  });
  if (overlapping) {
    throw new AppError(409, 'DATES_UNAVAILABLE', 'Those dates are already booked');
  }

  const rentCents = rentCentsFor(listing, start, end);
  const feeCents = serviceFeeCents(rentCents);

  const booking = await Booking.create({
    listing: listing._id,
    student: student._id,
    owner: listing.owner,
    startDate: start,
    endDate: end,
    message,
    rentCents,
    feeCents,
    depositCents: listing.depositCents ?? 0,
    ownerRespondBy: new Date(Date.now() + OWNER_RESPOND_WINDOW_MS),
  });

  return booking;
}

const populateParties = (query) =>
  query
    .populate('listing', 'title photos type rentPerMonthCents pricePerDayCents')
    .populate('student owner', 'name');

export async function listMyBookings(user) {
  const [asStudent, asOwner] = await Promise.all([
    populateParties(Booking.find({ student: user._id })).sort({ createdAt: -1 }),
    populateParties(Booking.find({ owner: user._id })).sort({ createdAt: -1 }),
  ]);
  for (const booking of [...asStudent, ...asOwner]) expireIfStale(booking);
  return { asStudent, asOwner };
}

export async function getBooking(user, id) {
  const booking = await Booking.findById(id);
  if (!booking) throw notFound();
  const isParty = booking.student.equals(user._id) || booking.owner.equals(user._id);
  if (!isParty) throw notFound();
  expireIfStale(booking);
  return booking;
}

export async function acceptBooking(user, id) {
  const booking = await getBooking(user, id);
  if (!booking.owner.equals(user._id)) {
    throw new AppError(403, 'FORBIDDEN', 'Only the owner can respond to this request');
  }
  if (booking.status !== 'pending_owner') {
    throw new AppError(409, 'BOOKING_NOT_PENDING', 'This request is no longer pending');
  }
  booking.status = 'accepted';
  await booking.save();
  return booking;
}

export async function declineBooking(user, id, reason) {
  const booking = await getBooking(user, id);
  if (!booking.owner.equals(user._id)) {
    throw new AppError(403, 'FORBIDDEN', 'Only the owner can respond to this request');
  }
  if (booking.status !== 'pending_owner') {
    throw new AppError(409, 'BOOKING_NOT_PENDING', 'This request is no longer pending');
  }
  booking.status = 'declined';
  booking.declineReason = reason;
  await booking.save();
  return booking;
}

export async function payForBooking(user, id) {
  const booking = await getBooking(user, id);
  if (!booking.student.equals(user._id)) {
    throw new AppError(403, 'FORBIDDEN', 'Only the student can pay for this booking');
  }
  if (booking.status !== 'accepted') {
    throw new AppError(409, 'BOOKING_NOT_ACCEPTED', 'This booking has not been accepted yet');
  }

  const rentHold = await holdFunds({
    amountCents: booking.rentCents + booking.feeCents,
    description: `Rent for booking ${booking.id}`,
  });
  await releaseFunds(rentHold);

  const depositHold =
    booking.depositCents > 0
      ? await holdFunds({
          amountCents: booking.depositCents,
          description: `Deposit for booking ${booking.id}`,
        })
      : null;

  booking.rentHold = rentHold;
  booking.depositHold = depositHold;
  booking.status = 'active';
  booking.paidAt = new Date();
  await booking.save();
  return booking;
}

export async function moveOutCheck(user, id, { ok, note, depositKeptCents = 0 }) {
  const booking = await getBooking(user, id);
  if (!booking.owner.equals(user._id)) {
    throw new AppError(403, 'FORBIDDEN', 'Only the owner can do the move-out check');
  }
  if (booking.status !== 'active') {
    throw new AppError(409, 'BOOKING_NOT_ACTIVE', 'This booking is not active');
  }
  const kept = ok ? 0 : Math.min(depositKeptCents, booking.depositCents);

  if (booking.depositHold) {
    await refundFunds(booking.depositHold);
  }

  booking.moveOut = { checkedAt: new Date(), ok, note, depositKeptCents: kept };
  booking.status = 'completed';
  await booking.save();
  return booking;
}
