import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { connectDatabase } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { University } from '../src/models/University.js';
import { Listing, DEMO_PHOTO_PREFIX } from '../src/models/Listing.js';
import { hashPassword } from '../src/utils/password.js';

const SELLERS = [
  { key: 'henok', name: 'Henok A.' },
  { key: 'lucija', name: 'Lucija K.' },
  { key: 'mira', name: 'Mira S.' },
];

const euros = (value) => Math.round(value * 100);

const LISTINGS = [
  {
    seller: 'henok',
    type: 'sell',
    title: 'Calculus textbook, 2nd edition',
    category: 'books',
    condition: 'good',
    priceCents: euros(12),
    photo: 'textbook',
    description:
      'Used for Calculus 1 and 2. A few pencil notes in the first chapters, no missing pages.',
  },
  {
    seller: 'mira',
    type: 'sell',
    title: 'Linear algebra notes and solved exercises',
    category: 'books',
    condition: 'used',
    priceCents: euros(6),
    photo: 'notes',
    description: 'My handwritten notes from the whole semester, with solved exam exercises.',
  },
  {
    seller: 'henok',
    type: 'sell',
    title: 'ThinkPad T480, 16 GB RAM',
    category: 'electronics',
    condition: 'good',
    priceCents: euros(220),
    photo: 'thinkpad',
    description:
      'Battery is new, charger included. 256 GB SSD, Windows 11. Small scratch on the lid.',
  },
  {
    seller: 'lucija',
    type: 'sell',
    title: 'MacBook Air 2019, 128 GB',
    category: 'electronics',
    condition: 'good',
    priceCents: euros(290),
    photo: 'macbook',
    description:
      'Works well, battery holds about 5 hours. Selling because I got a new one for my exchange.',
  },
  {
    seller: 'mira',
    type: 'sell',
    title: 'Dell Latitude 5490',
    category: 'electronics',
    condition: 'used',
    priceCents: euros(180),
    photo: 'dell',
    description: 'Good for coding and writing. 8 GB RAM, charger included.',
  },
  {
    seller: 'henok',
    type: 'sell',
    title: 'HP EliteBook 840',
    category: 'electronics',
    condition: 'good',
    priceCents: euros(160),
    photo: 'hp',
    description: 'Light and fast enough for studying. Keyboard is in perfect shape.',
  },
  {
    seller: 'mira',
    type: 'sell',
    title: 'Kitchen set: pots and pans',
    category: 'kitchen',
    condition: 'used',
    priceCents: euros(15),
    photo: 'kitchen',
    description: 'Two pots, a pan and lids. I am leaving Rijeka in February.',
  },
  {
    seller: 'lucija',
    type: 'sell',
    title: 'Black desk lamp',
    category: 'furniture',
    condition: 'like_new',
    priceCents: euros(10),
    photo: 'lamp-black',
    description: 'Adjustable arm, warm light. Bulb included.',
  },
  {
    seller: 'henok',
    type: 'rent',
    title: 'ThinkPad for exam weeks',
    category: 'electronics',
    condition: 'good',
    pricePerDayCents: euros(5),
    depositCents: euros(60),
    photo: 'thinkpad-rent',
    description: 'Borrow a laptop for a few days if yours broke before an exam.',
    availableDays: [3, 40],
  },
  {
    seller: 'mira',
    type: 'rent',
    title: 'Cooking pot set for a party',
    category: 'kitchen',
    condition: 'used',
    pricePerDayCents: euros(2),
    depositCents: euros(20),
    photo: 'kitchen',
    description: 'Big pots for cooking for a group. Return them clean.',
    availableDays: [2, 30],
  },
  {
    seller: 'lucija',
    type: 'giveaway',
    title: 'Statistics notes from last year',
    category: 'books',
    condition: 'used',
    photo: 'notes',
    description: 'Free for anyone taking Statistics this semester.',
  },
  {
    seller: 'mira',
    type: 'giveaway',
    title: 'Desk lamp, free before I move out',
    category: 'furniture',
    condition: 'good',
    photo: 'lamp-black',
    description: 'Pick it up before the end of January.',
  },
  {
    seller: 'lucija',
    type: 'sublet',
    title: 'Single room, shared flat, Trsat',
    category: 'room',
    rentPerMonthCents: euros(330),
    depositCents: euros(330),
    photo: 'room-trsat',
    description:
      'My room while I am on exchange. Quiet flat with two other students, 5 minutes to campus.',
    room: {
      furnished: true,
      wifi: true,
      nearBus: true,
      details: 'Single room, shared flat, 3 people',
    },
    availableDates: ['2027-02-01', '2027-06-30'],
  },
  {
    seller: 'mira',
    type: 'sublet',
    title: 'Room for the summer near campus',
    category: 'room',
    rentPerMonthCents: euros(280),
    depositCents: euros(280),
    photo: 'room-summer',
    description: 'Bright room for July to mid September. Bills included.',
    room: {
      furnished: true,
      wifi: true,
      nearBus: false,
      details: 'Single room, shared flat, 2 people',
    },
    availableDates: ['2027-07-01', '2027-09-15'],
  },
  {
    seller: 'henok',
    type: 'sublet',
    title: 'Bed in a double room, Trsat',
    category: 'room',
    rentPerMonthCents: euros(210),
    depositCents: euros(150),
    photo: 'room-double',
    description: 'Shared room with one other international student. Good for a short stay.',
    room: {
      furnished: true,
      wifi: true,
      nearBus: true,
      details: 'Double room, shared with 1 student',
    },
    availableDates: ['2027-03-01', '2027-07-31'],
  },
];

const demoEmail = (key, domain) => `demo-${key}@${domain}`;

await connectDatabase(env.MONGODB_URI);

const university = await University.findOne().sort({ createdAt: 1 });
if (!university) {
  console.error('No university found. Run npm run seed first.');
  await mongoose.disconnect();
  process.exit(1);
}

const campus = university.campuses[0];
const spots = campus.pickupSpots;
const domain = university.emailDomains[0] ?? 'example.com';
const remove = process.argv.includes('--remove');
const passwordIndex = process.argv.indexOf('--password');
const sellerPassword = passwordIndex > -1 ? process.argv[passwordIndex + 1] : null;
if (sellerPassword !== null && (!sellerPassword || sellerPassword.length < 8)) {
  console.error('The --password value needs at least 8 characters.');
  await mongoose.disconnect();
  process.exit(1);
}

const sellerIds = {};
for (const seller of SELLERS) {
  const email = demoEmail(seller.key, domain);
  const existing = await User.findOne({ email });
  if (remove) {
    if (existing) await Listing.deleteMany({ owner: existing._id });
    continue;
  }
  const passwordHash = await hashPassword(
    sellerPassword ?? crypto.randomBytes(24).toString('base64url'),
  );
  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        name: seller.name,
        passwordHash,
        university: university._id,
        campusId: campus._id,
        verification: {
          status: 'verified',
          method: 'email',
          universityEmail: email,
          verifiedAt: new Date(),
        },
      },
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  );
  sellerIds[seller.key] = user._id;
  await Listing.deleteMany({ owner: user._id });
}

if (remove) {
  console.log('Demo listings removed.');
  await mongoose.disconnect();
  process.exit(0);
}

const now = Date.now();
const day = 24 * 60 * 60 * 1000;
const docs = LISTINGS.map(({ seller, photo, availableDays, availableDates, ...fields }, index) => {
  const spot = spots[index % spots.length];
  const doc = {
    ...fields,
    owner: sellerIds[seller],
    university: university._id,
    campusId: campus._id,
    status: 'live',
    photos: [{ filename: `${DEMO_PHOTO_PREFIX}${photo}.jpg` }],
    pickupSpotId: spot._id,
    location: spot.location,
    publishedAt: new Date(now - index * 3 * 60 * 60 * 1000),
  };
  if (availableDays) {
    doc.availableFrom = new Date(now + availableDays[0] * day);
    doc.availableTo = new Date(now + availableDays[1] * day);
  }
  if (availableDates) {
    doc.availableFrom = new Date(`${availableDates[0]}T00:00:00Z`);
    doc.availableTo = new Date(`${availableDates[1]}T00:00:00Z`);
  }
  return doc;
});

await Listing.insertMany(docs);
console.log(
  `Added ${docs.length} demo listings from ${SELLERS.length} demo sellers at ${university.name}.`,
);

await mongoose.disconnect();
