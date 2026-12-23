import mongoose from 'mongoose';
import { jsonOptions } from './jsonOptions.js';

export const RESERVATION_STATUSES = [
  'pending_seller',
  'confirmed',
  'picked_up',
  'canceled',
  'expired',
  'buyer_no_show',
  'seller_no_show',
];

export const SELLER_CONFIRM_WINDOW_MS = 24 * 60 * 60 * 1000;
export const FREE_CANCEL_WINDOW_MS = 2 * 60 * 60 * 1000;

function randomPickupCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

const reservationSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: RESERVATION_STATUSES, default: 'pending_seller' },
    priceCents: { type: Number, required: true, min: 0 },
    feeCents: { type: Number, required: true, min: 0 },
    totalCents: { type: Number, required: true, min: 0 },
    pickupSpotId: { type: mongoose.Schema.Types.ObjectId, required: true },
    pickupAt: { type: Date, required: true },
    pickupCode: { type: String, default: randomPickupCode },
    sellerConfirmBy: { type: Date, required: true },
    paymentHold: {
      provider: String,
      reference: String,
    },
    confirmedAt: Date,
    pickedUpAt: Date,
    canceledAt: Date,
    canceledBy: { type: String, enum: ['buyer', 'seller', 'system'] },
    cancelReason: String,
  },
  { timestamps: true, toJSON: jsonOptions },
);

reservationSchema.index({ buyer: 1, status: 1 });
reservationSchema.index({ seller: 1, status: 1 });

export const Reservation = mongoose.model('Reservation', reservationSchema);
