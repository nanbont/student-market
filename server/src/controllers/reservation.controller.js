import {
  createReservation,
  listMyReservations,
  getReservation,
  confirmBySeller,
  cancelReservation,
  confirmPickup,
  confirmBySellerCode,
  reportSellerNoShow,
  reportBuyerNoShow,
} from '../services/reservation.service.js';

export async function create(req, res) {
  const listingId = req.params.id ?? req.params.listingId;
  const reservation = await createReservation(req.user, listingId, req.body);
  res.status(201).json({ reservation });
}

export async function mine(req, res) {
  const { asBuyer, asSeller } = await listMyReservations(req.user);
  res.json({ asBuyer, asSeller });
}

export async function show(req, res) {
  const reservation = await getReservation(req.user, req.params.id);
  res.json({ reservation });
}

export async function confirm(req, res) {
  const reservation = await confirmBySeller(req.user, req.params.id);
  res.json({ reservation });
}

export async function cancel(req, res) {
  const reservation = await cancelReservation(req.user, req.params.id, req.body.reason);
  res.json({ reservation });
}

export async function confirmPickupByBuyer(req, res) {
  const reservation = await confirmPickup(req.user, req.params.id, req.body);
  res.json({ reservation });
}

export async function confirmPickupBySeller(req, res) {
  const reservation = await confirmBySellerCode(req.user, req.params.id, req.body);
  res.json({ reservation });
}

export async function sellerNoShow(req, res) {
  const reservation = await reportSellerNoShow(req.user, req.params.id);
  res.json({ reservation });
}

export async function buyerNoShow(req, res) {
  const reservation = await reportBuyerNoShow(req.user, req.params.id);
  res.json({ reservation });
}
