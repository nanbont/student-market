import mongoose from 'mongoose';
import { pointSchema } from './pointSchema.js';
import { jsonOptions } from './jsonOptions.js';

const pickupSpotSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: pointSchema, required: true },
  },
  { toJSON: jsonOptions },
);

const campusSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: pointSchema, required: true },
    pickupSpots: { type: [pickupSpotSchema], default: [] },
  },
  { toJSON: jsonOptions },
);

const universitySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    country: { type: String, required: true, uppercase: true, minlength: 2, maxlength: 2 },
    city: { type: String, required: true, trim: true },
    emailDomains: {
      type: [{ type: String, lowercase: true, trim: true }],
      validate: {
        validator: (domains) => domains.length > 0,
        message: 'At least one email domain is required',
      },
    },
    campuses: {
      type: [campusSchema],
      validate: {
        validator: (campuses) => campuses.length > 0,
        message: 'At least one campus is required',
      },
    },
  },
  { timestamps: true, toJSON: jsonOptions },
);

universitySchema.index({ emailDomains: 1 });
universitySchema.index({ 'campuses.location': '2dsphere' });

export const University = mongoose.model('University', universitySchema);
