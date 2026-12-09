import {
  createDraft,
  updateDraft,
  addPhotos,
  removePhoto,
  publishListings,
  listMyListings,
  getListing,
  deleteDraft,
  missingFields,
} from '../services/listing.service.js';

const withMissing = (listing) => ({ ...listing.toJSON(), missing: missingFields(listing) });

export async function create(req, res) {
  const listing = await createDraft(req.user, req.body);
  res.status(201).json({ listing: withMissing(listing) });
}

export async function update(req, res) {
  const listing = await updateDraft(req.user, req.params.id, req.body);
  res.json({ listing: withMissing(listing) });
}

export async function uploadPhotos(req, res) {
  const listing = await addPhotos(req.user, req.params.id, req.files);
  res.status(201).json({ listing: withMissing(listing) });
}

export async function deletePhoto(req, res) {
  const listing = await removePhoto(req.user, req.params.id, req.params.photoId);
  res.json({ listing: withMissing(listing) });
}

export async function publish(req, res) {
  const listings = await publishListings(req.user, req.body.ids);
  res.json({ listings });
}

export async function mine(req, res) {
  const listings = await listMyListings(req.user);
  res.json({ listings: listings.map(withMissing) });
}

export async function show(req, res) {
  const listing = await getListing(req.user, req.params.id);
  res.json({ listing: withMissing(listing) });
}

export async function remove(req, res) {
  await deleteDraft(req.user, req.params.id);
  res.status(204).end();
}
