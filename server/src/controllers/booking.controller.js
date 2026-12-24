import {
  createBookingRequest,
  listMyBookings,
  getBooking,
  acceptBooking,
  declineBooking,
  payForBooking,
  moveOutCheck,
} from '../services/booking.service.js';

export async function create(req, res) {
  const listingId = req.params.id ?? req.params.listingId;
  const booking = await createBookingRequest(req.user, listingId, req.body);
  res.status(201).json({ booking });
}

export async function mine(req, res) {
  const { asStudent, asOwner } = await listMyBookings(req.user);
  res.json({ asStudent, asOwner });
}

export async function show(req, res) {
  const booking = await getBooking(req.user, req.params.id);
  res.json({ booking });
}

export async function accept(req, res) {
  const booking = await acceptBooking(req.user, req.params.id);
  res.json({ booking });
}

export async function decline(req, res) {
  const booking = await declineBooking(req.user, req.params.id, req.body.reason);
  res.json({ booking });
}

export async function pay(req, res) {
  const booking = await payForBooking(req.user, req.params.id);
  res.json({ booking });
}

export async function moveOut(req, res) {
  const booking = await moveOutCheck(req.user, req.params.id, req.body);
  res.json({ booking });
}
