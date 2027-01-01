import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { connectDatabase } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { University } from '../src/models/University.js';
import { hashPassword } from '../src/utils/password.js';

const [emailArg, password, ...nameParts] = process.argv.slice(2);
const email = emailArg?.trim().toLowerCase();
const name = nameParts.join(' ').trim() || 'Demo Student';

if (!email || !password || password.length < 8) {
  console.error('Usage: npm run create-demo -- <email> <password (8+ characters)> [name]');
  process.exit(1);
}

await connectDatabase(env.MONGODB_URI);

const university = await University.findOne().sort({ createdAt: 1 });
if (!university) {
  console.error('No university found. Run npm run seed first.');
  await mongoose.disconnect();
  process.exit(1);
}

const user = await User.findOneAndUpdate(
  { email },
  {
    $set: {
      name,
      passwordHash: await hashPassword(password),
      passwordChangedAt: new Date(Date.now() - 1000),
      university: university._id,
      campusId: university.campuses[0]?._id,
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

console.log(`Demo account ready: ${user.email} (${user.name}), verified at ${university.name}`);

await mongoose.disconnect();
