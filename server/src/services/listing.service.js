import fs from 'node:fs/promises';
import { Listing, LISTING_PHOTO_FOLDER, MAX_PHOTOS } from '../models/Listing.js';
import { AppError } from '../utils/AppError.js';
import { uploadPath } from '../middleware/upload.js';

const removePhotoFiles = (photos) =>
  Promise.all(
    photos.map((photo) =>
      fs.rm(uploadPath(LISTING_PHOTO_FOLDER, photo.filename ?? photo), { force: true }),
    ),
  );

const notFound = () => new AppError(404, 'LISTING_NOT_FOUND', 'Listing not found');

const isOwner = (listing, user) =>
  listing.owner._id?.equals(user._id) ?? listing.owner.equals(user._id);

const priceFieldsByType = {
  sell: ['priceCents'],
  rent: ['pricePerDayCents', 'availableFrom', 'availableTo'],
  sublet: ['rentPerMonthCents', 'availableFrom', 'availableTo'],
  giveaway: [],
};

export function missingFields(listing) {
  const missing = [];
  if (listing.photos.length === 0) missing.push('photos');
  for (const field of ['title', 'category', 'condition', 'pickupSpotId']) {
    if (!listing[field]) missing.push(field);
  }
  for (const field of priceFieldsByType[listing.type]) {
    if (!listing[field]) missing.push(field);
  }
  const datesInOrder =
    !listing.availableFrom || !listing.availableTo || listing.availableTo >= listing.availableFrom;
  if (!datesInOrder) missing.push('availableTo');
  return missing;
}

export async function campusOf(user) {
  await user.populate('university');
  const campus = user.university.campuses.id(user.campusId) ?? user.university.campuses[0];
  if (!campus) throw new AppError(400, 'CAMPUS_NOT_FOUND', 'Set your campus in your profile');
  return campus;
}

async function findOwnedDraft(user, listingId) {
  const listing = await Listing.findById(listingId);
  if (!listing || !isOwner(listing, user)) throw notFound();
  if (listing.status !== 'draft') {
    throw new AppError(409, 'LISTING_NOT_EDITABLE', 'Only drafts can be changed for now');
  }
  return listing;
}

export async function createDraft(user, { type }) {
  const campus = await campusOf(user);
  return Listing.create({
    owner: user._id,
    university: user.university._id,
    campusId: campus._id,
    type,
    category: type === 'sublet' ? 'room' : undefined,
  });
}

export async function updateDraft(user, listingId, changes) {
  const listing = await findOwnedDraft(user, listingId);

  if (changes.pickupSpotId) {
    const campus = await campusOf(user);
    const spot = campus.pickupSpots.id(changes.pickupSpotId);
    if (!spot)
      throw new AppError(400, 'PICKUP_SPOT_NOT_FOUND', 'Choose a pickup spot of your campus');
    listing.location = spot.location;
  }
  const { room = {}, ...fields } = changes;
  listing.set(fields);
  Object.entries(room).forEach(([key, value]) => listing.set(`room.${key}`, value));
  return listing.save();
}

export async function addPhotos(user, listingId, files) {
  const filenames = files.map((file) => file.filename);
  try {
    const listing = await findOwnedDraft(user, listingId);
    if (listing.photos.length + filenames.length > MAX_PHOTOS) {
      throw new AppError(400, 'TOO_MANY_PHOTOS', `A listing can have up to ${MAX_PHOTOS} photos`, {
        max: MAX_PHOTOS,
      });
    }
    listing.photos.push(...filenames.map((filename) => ({ filename })));
    return await listing.save();
  } catch (error) {
    await removePhotoFiles(filenames);
    throw error;
  }
}

export async function removePhoto(user, listingId, photoId) {
  const listing = await findOwnedDraft(user, listingId);
  const photo = listing.photos.id(photoId);
  if (!photo) throw new AppError(404, 'PHOTO_NOT_FOUND', 'Photo not found');
  await removePhotoFiles([photo]);
  photo.deleteOne();
  return listing.save();
}

export async function publishListings(user, ids) {
  const listings = await Listing.find({ _id: { $in: ids }, owner: user._id, status: 'draft' });
  if (listings.length !== new Set(ids).size) throw notFound();

  const incomplete = listings
    .map((listing) => ({ id: listing.id, title: listing.title, missing: missingFields(listing) }))
    .filter((item) => item.missing.length > 0);
  if (incomplete.length > 0) {
    throw new AppError(400, 'LISTING_INCOMPLETE', 'Some information is missing', {
      listings: incomplete,
    });
  }

  const publishedAt = new Date();
  await Listing.updateMany({ _id: { $in: ids } }, { status: 'live', publishedAt });
  return Listing.find({ _id: { $in: ids } }).sort({ createdAt: 1 });
}

export function listMyListings(user) {
  return Listing.find({ owner: user._id, status: { $ne: 'archived' } }).sort({ updatedAt: -1 });
}

export async function getListing(user, listingId) {
  const listing = await Listing.findById(listingId).populate({
    path: 'owner',
    select: 'name verification.status university',
    populate: { path: 'university', select: 'name city' },
  });
  if (!listing) throw notFound();
  if (listing.status === 'draft' && !isOwner(listing, user)) throw notFound();
  return listing;
}

export async function deleteDraft(user, listingId) {
  const listing = await findOwnedDraft(user, listingId);
  await removePhotoFiles(listing.photos);
  await listing.deleteOne();
}
