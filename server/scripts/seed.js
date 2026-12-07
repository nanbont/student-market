import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { connectDatabase } from '../src/config/db.js';
import { upsertUniversity } from '../src/services/university.service.js';

const universitiesFile = new URL('../seed/universities.json', import.meta.url);
const universities = JSON.parse(await readFile(universitiesFile, 'utf8'));

await connectDatabase(env.MONGODB_URI);

for (const data of universities) {
  await upsertUniversity(data);
  console.log(`Seeded ${data.name}`);
}

await mongoose.disconnect();
