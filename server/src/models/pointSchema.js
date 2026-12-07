import mongoose from 'mongoose';

const isLongitude = (value) => value >= -180 && value <= 180;
const isLatitude = (value) => value >= -90 && value <= 90;

export const pointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: ([lng, lat, ...rest]) =>
          rest.length === 0 && isLongitude(lng) && isLatitude(lat),
        message: 'Coordinates must be [longitude, latitude]',
      },
    },
  },
  { _id: false },
);
