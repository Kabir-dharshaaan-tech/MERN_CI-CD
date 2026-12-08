import fs from 'node:fs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

const WINDOWS_MONGOD_PATHS = [
  'C:/Program Files/MongoDB/Server/8.0/bin/mongod.exe',
  'C:/Program Files/MongoDB/Server/7.0/bin/mongod.exe',
];

function findLocalMongodBinary() {
  if (process.env.MONGOMS_SYSTEM_BINARY) {
    return process.env.MONGOMS_SYSTEM_BINARY;
  }
  return WINDOWS_MONGOD_PATHS.find((candidate) => fs.existsSync(candidate));
}

export async function connectTestDB() {
  process.env.NODE_ENV = 'test';

  if (process.env.TEST_MONGO_URI) {
    await mongoose.connect(process.env.TEST_MONGO_URI);
    return;
  }

  const systemBinary = findLocalMongodBinary();
  mongoServer = await MongoMemoryServer.create(
    systemBinary ? { binary: { systemBinary } } : undefined
  );
  await mongoose.connect(mongoServer.getUri());
}

export async function clearTestDB() {
  const { collections } = mongoose.connection;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({}))
  );
}

export async function closeTestDB() {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = undefined;
  }
}

