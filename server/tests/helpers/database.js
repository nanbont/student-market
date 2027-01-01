import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let server;

export async function startTestDatabase() {
  server = await MongoMemoryServer.create();
  await mongoose.connect(server.getUri());
  // Wait until every index is built. Without this, the first search can run
  // before the 2dsphere index exists, and $geoNear fails with a 500.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}

export async function clearTestDatabase() {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

export async function stopTestDatabase() {
  await mongoose.disconnect();
  await server.stop();
}
