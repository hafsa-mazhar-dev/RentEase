import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import argon2 from "argon2";
import mongoose from "mongoose";
import User from "./models/User.js";

// In terminal mode, readline handles typing. For passwords, give it no output.
async function ask(label, hidden = false) {
  const prompt = createInterface({
    input: process.stdin,
    output: hidden ? undefined : process.stdout,
    terminal: true,
    historySize: 0,
  });

  try {
    if (hidden) {
      process.stdout.write(label);
      return await prompt.question("");
    }
    return await prompt.question(label);
  } finally {
    prompt.close();
    if (hidden) {
      console.log();
    }
  }
}

async function createAdmin() {
  process.exitCode = 1;
  if (process.cwd() !== resolve(import.meta.dirname, "..")) {
    console.error("Run node Backend/createAdmin.js from the RentEase root.");
    return;
  }
  if (!process.stdin.isTTY) {
    console.error("Run this script in an interactive terminal.");
    return;
  }

  let failureMessage = "Could not load the root .env file.";
  try {
    process.loadEnvFile(new URL("../.env", import.meta.url));
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.error("MONGODB_URI is missing.");
      return;
    }

    // Check the database name before connecting, just like seedListings.js.
    failureMessage = "The MongoDB connection string is invalid.";
    const configuredDatabase = new mongoose.mongo.MongoClient(uri).options.dbName;
    if (configuredDatabase !== "rentease") {
      console.error("The configured database must be rentease.");
      return;
    }

    failureMessage = "Could not read the administrator details.";
    const fullName = (await ask("Full name: ")).trim();
    const email = (await ask("Email: ")).trim().toLowerCase();
    const phone = (await ask("Phone number: ")).trim();
    if (!fullName || !email || !phone) {
      console.error("Full name, email and phone number are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      console.error("Enter a valid email address.");
      return;
    }

    const password = await ask("Password: ", true);
    const confirmation = await ask("Confirm password: ", true);
    if (password.trim() === "") {
      console.error("A password is required.");
      return;
    }
    if (password !== confirmation) {
      console.error("Passwords do not match.");
      return;
    }

    failureMessage = "Could not connect to MongoDB.";
    await mongoose.connect(uri);
    if (mongoose.connection.name !== "rentease") {
      console.error("The connected database must be rentease.");
      return;
    }

    failureMessage = "Could not check the email address.";
    await User.init();
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.error("Email is already registered. No account was changed.");
      return;
    }

    failureMessage = "Could not create the administrator account.";
    const passwordHash = await argon2.hash(password);
    await User.create({ fullName, email, phone, passwordHash, role: "admin" });
    console.log("Administrator account created successfully.");
    process.exitCode = 0;
  } catch (error) {
    // The unique index also protects against two simultaneous registrations.
    if (error.code === 11000) {
      console.error("Email is already registered. No account was changed.");
    } else {
      console.error(failureMessage);
    }
  } finally {
    await mongoose.disconnect();
  }
}

if (import.meta.main) {
  createAdmin().catch(() => {
    console.error("Could not close the database connection.");
    process.exitCode = 1;
  });
}
