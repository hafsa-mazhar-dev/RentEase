import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import Listing from "./models/Listing.js";

async function seedListings() {
  let failureMessage = "Could not load the root .env file.";

  try {
    process.loadEnvFile(new URL("../.env", import.meta.url));
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.error("MONGODB_URI is missing.");
      process.exitCode = 1;
      return;
    }

    failureMessage = "Could not read the sample listings.";
    const sampleFile = new URL("../Frontend/public/sample-listings.json", import.meta.url);
    const rooms = JSON.parse(await readFile(sampleFile, "utf8"));

    failureMessage = "The sample listings failed validation.";
    for (const room of rooms) {
      await new Listing(room).validate();
    }
    const ids = rooms.map((room) => room.id);

    // Mongoose can start creating indexes as soon as it connects.
    // Check the configured database first, then confirm the live connection.
    failureMessage = "The MongoDB connection string is invalid.";
    const configuredDatabase = new mongoose.mongo.MongoClient(uri).options.dbName;
    if (configuredDatabase !== "rentease") {
      console.error("The configured database must be rentease.");
      process.exitCode = 1;
      return;
    }

    failureMessage = "Could not connect to MongoDB.";
    await mongoose.connect(uri);
    if (mongoose.connection.name !== "rentease") {
      console.error("The connected database must be rentease.");
      process.exitCode = 1;
      return;
    }

    failureMessage = "Could not initialize the listing index.";
    await Listing.init();

    let inserted = 0;
    for (const room of rooms) {
      failureMessage = "Could not seed a listing.";
      const result = await Listing.updateOne(
        { id: room.id },
        { $setOnInsert: room },
        { upsert: true },
      );
      inserted += result.upsertedCount;
    }

    failureMessage = "Could not read back all sample listings.";
    const savedRooms = await Listing.find({ id: { $in: ids } })
      .select("id rent available -_id")
      .sort({ id: 1 });
    if (savedRooms.length !== ids.length) {
      console.error(failureMessage);
      process.exitCode = 1;
      return;
    }
    for (const room of savedRooms) {
      console.log(`${room.id} | rent: ${room.rent} | available: ${room.available}`);
    }
    console.log(`Newly inserted: ${inserted}`);
  } catch {
    console.error(failureMessage);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedListings().catch(() => {
  console.error("Could not close the database connection.");
  process.exitCode = 1;
});
