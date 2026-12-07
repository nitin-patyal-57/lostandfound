import mongoose from "mongoose";

/**
 * Connect using MONGO_URI if provided (Atlas/local Mongo).
 * Otherwise spin up an embedded in-memory MongoDB — no Atlas needed.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI?.trim();
  const useMemory =
    !uri ||
    uri === "memory" ||
    uri === "local" ||
    process.env.DB_MODE === "memory";

  if (!useMemory) {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log("MongoDB connected:", mongoose.connection.name);
    return;
  }

  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: "campusfind" });
  console.log("Using embedded in-memory MongoDB (no external DB required)");
}
