import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { connectDatabase } from '../src/config/db.js';
import { User } from '../src/models/User.js';

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error('Usage: npm run create-admin -- <email of an existing account>');
  process.exit(1);
}

await connectDatabase(env.MONGODB_URI);

const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });
console.log(user ? `${user.email} is now an admin` : `No account found for ${email}`);

await mongoose.disconnect();
process.exitCode = user ? 0 : 1;
