import mongoose from 'mongoose';
import { jsonOptions } from './jsonOptions.js';

export const BOOKING_STATUSES = [
  'pending_owner',
  'accepted',
  'declined',
  'expired',
  'active',
  'completed',
];

export const OWNER_RESPOND_WINDOW_MS = 24 * 60 * 60 * 1000;

const bookingSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: BOOKING_STATUSES, default: 'pending_owner' },
    message: { type: String, trim: true, maxlength: 500 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    rentCents: { type: Number, required: true, min: 0 },
    feeCents: { type: Number, required: true, min: 0 },
    depositCents: { type: Number, required: true, min: 0 },
    ownerRespondBy: { type: Date, required: true },
    declineReason: String,
    paidAt: Date,
    rentHold: { provider: String, reference: String },
    depositHold: { provider: String, reference: String },
    moveOut: {
      checkedAt: Date,
      ok: Boolean,
      note: String,
      depositKeptCents: { type: Number, default: 0 },
    },
  },
  { timestamps: true, toJSON: jsonOptions },
);

bookingSchema.index({ listing: 1, status: 1 });
bookingSchema.index({ student: 1, status: 1 });
bookingSchema.index({ owner: 1, status: 1 });

export const Booking = mongoose.model('Booking', bookingSchema);
