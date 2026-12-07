import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let server;

export async function startTestDatabase() {
  server = await MongoMemoryServer.create();
  await mongoose.connect(server.getUri());
}

export async function clearTestDatabase() {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
}

export async function stopTestDatabase() {
  await mongoose.disconnect();
  await server.stop();
}
