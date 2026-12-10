import mongoose from 'mongoose';
import { CATEGORIES, LISTING_TYPES } from './Listing.js';
import { jsonOptions } from './jsonOptions.js';

const savedSearchSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    filters: {
      q: String,
      type: { type: String, enum: LISTING_TYPES },
      category: { type: String, enum: CATEGORIES },
      maxPriceCents: Number,
      maxDistanceKm: Number,
    },
  },
  { timestamps: true, toJSON: jsonOptions },
);

export const SavedSearch = mongoose.model('SavedSearch', savedSearchSchema);
