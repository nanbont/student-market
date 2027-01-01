import mongoose from 'mongoose';
import { pointSchema } from './pointSchema.js';
import { jsonOptions } from './jsonOptions.js';

export const LISTING_TYPES = ['sell', 'rent', 'sublet', 'giveaway'];
export const CATEGORIES = [
  'books',
  'electronics',
  'furniture',
  'kitchen',
  'clothing',
  'sports',
  'bikes',
  'room',
  'other',
];
export const CONDITIONS = ['new', 'like_new', 'good', 'used'];
export const LISTING_STATUSES = ['draft', 'live', 'reserved', 'sold', 'rented', 'archived'];
export const MAX_PHOTOS = 8;
export const LISTING_PHOTO_FOLDER = 'listings';

const cents = {
  type: Number,
  min: 0,
  validate: { validator: Number.isInteger, message: 'Money must be in whole cents' },
};

const photoSchema = new mongoose.Schema(
  { filename: { type: String, required: true } },
  {
    toJSON: {
      ...jsonOptions,
      transform(doc, ret) {
        delete ret._id;
        delete ret.filename;
        return ret;
      },
    },
  },
);

export const DEMO_PHOTO_PREFIX = 'demo/';

photoSchema.virtual('url').get(function url() {
  if (this.filename.startsWith(DEMO_PHOTO_PREFIX)) return `/${this.filename}`;
  return `/api/uploads/${LISTING_PHOTO_FOLDER}/${this.filename}`;
});

const listingSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    university: { type: mongoose.Schema.Types.ObjectId, ref: 'University', required: true },
    campusId: { type: mongoose.Schema.Types.ObjectId, required: true },
    type: { type: String, enum: LISTING_TYPES, required: true },
    status: { type: String, enum: LISTING_STATUSES, default: 'draft' },
    title: { type: String, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 2000 },
    category: { type: String, enum: CATEGORIES },
    condition: { type: String, enum: CONDITIONS },
    photos: { type: [photoSchema], default: [] },
    priceCents: cents,
    pricePerDayCents: cents,
    rentPerMonthCents: cents,
    depositCents: cents,
    availableFrom: Date,
    availableTo: Date,
    room: {
      furnished: Boolean,
      wifi: Boolean,
      nearBus: Boolean,
      details: { type: String, trim: true, maxlength: 200 },
    },
    pickupSpotId: mongoose.Schema.Types.ObjectId,
    location: pointSchema,
    publishedAt: Date,
  },
  { timestamps: true, toJSON: jsonOptions },
);

listingSchema.index({ status: 1, university: 1, publishedAt: -1 });
listingSchema.index({ location: '2dsphere' });

export const Listing = mongoose.model('Listing', listingSchema);
