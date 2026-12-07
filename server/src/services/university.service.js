import { University } from '../models/University.js';

export function listUniversities() {
  return University.find().sort({ name: 1 });
}

const withExistingId = (item, existing) => (existing ? { ...item, _id: existing._id } : item);
const findByName = (items, name) => items?.find((item) => item.name === name);

function mergeCampuses(existingCampuses, incomingCampuses) {
  return incomingCampuses.map((campus) => {
    const existingCampus = findByName(existingCampuses, campus.name);
    const pickupSpots = (campus.pickupSpots ?? []).map((spot) =>
      withExistingId(spot, findByName(existingCampus?.pickupSpots, spot.name)),
    );
    return withExistingId({ ...campus, pickupSpots }, existingCampus);
  });
}

export async function upsertUniversity(data) {
  const existing = await University.findOne({ slug: data.slug });
  if (!existing) return University.create(data);

  existing.set({ ...data, campuses: mergeCampuses(existing.campuses, data.campuses) });
  return existing.save();
}
