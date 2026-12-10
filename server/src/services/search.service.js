import { Listing } from '../models/Listing.js';
import { campusOf } from './listing.service.js';

export const PAGE_SIZE = 20;

const PRICE_FIELD = { sell: 'priceCents', rent: 'pricePerDayCents', sublet: 'rentPerMonthCents' };

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildMatch(user, filters) {
  const match = { status: 'live', university: user.university._id };
  if (filters.type) match.type = filters.type;
  if (filters.category) match.category = filters.category;

  const conditions = [];
  if (filters.q) {
    const words = new RegExp(escapeRegex(filters.q), 'i');
    conditions.push({ $or: [{ title: words }, { description: words }] });
  }
  if (filters.maxPriceCents !== undefined) {
    conditions.push({
      $or: [
        { type: 'giveaway' },
        ...Object.entries(PRICE_FIELD).map(([type, field]) => ({
          type,
          [field]: { $lte: filters.maxPriceCents },
        })),
      ],
    });
  }
  if (conditions.length) match.$and = conditions;
  return match;
}

const sortStages = {
  newest: [{ $sort: { publishedAt: -1, _id: -1 } }],
  distance: [],
  price: [
    {
      $addFields: {
        sortPrice: {
          $ifNull: [
            '$priceCents',
            { $ifNull: ['$pricePerDayCents', { $ifNull: ['$rentPerMonthCents', 0] }] },
          ],
        },
      },
    },
    { $sort: { sortPrice: 1, _id: 1 } },
  ],
};

export async function searchListings(user, { sort, page, ...filters }) {
  const campus = await campusOf(user);
  const geoNear = {
    near: campus.location.toObject(),
    distanceField: 'distanceMeters',
    spherical: true,
    query: buildMatch(user, filters),
  };
  if (filters.maxDistanceKm) geoNear.maxDistance = filters.maxDistanceKm * 1000;

  const hits = await Listing.aggregate([
    { $geoNear: geoNear },
    ...sortStages[sort],
    { $skip: (page - 1) * PAGE_SIZE },
    { $limit: PAGE_SIZE + 1 },
    { $project: { _id: 1, distanceMeters: 1 } },
  ]);

  const pageHits = hits.slice(0, PAGE_SIZE);
  const listings = await Listing.find({ _id: { $in: pageHits.map((hit) => hit._id) } }).populate(
    'owner',
    'name verification.status',
  );
  const byId = new Map(listings.map((listing) => [listing.id, listing]));

  return {
    listings: pageHits.map((hit) => ({
      ...byId.get(hit._id.toString()).toJSON(),
      distanceMeters: Math.round(hit.distanceMeters),
    })),
    hasMore: hits.length > PAGE_SIZE,
    campus: { id: campus.id, name: campus.name, location: campus.location },
  };
}
