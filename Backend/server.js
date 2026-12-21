import { existsSync } from "node:fs";
import MongoStore from "connect-mongo";
import express from "express";
import session from "express-session";
import mongoose from "mongoose";
import User from "./models/User.js";
import { publicRouter, authRouter, favouritesRouter, adminRouter, createOwnerListingsRouter } from "./router.js";

const app = express();

// JSON parsing errors can contain request data. Send only a short message.
authRouter.use("/signup", (error, req, res, next) => {
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: "Invalid signup request" });
  }
  res.status(500).json({ message: "Could not create account" });
});

authRouter.use("/login", (error, req, res, next) => {
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: "Invalid login request" });
  }
  res.status(500).json({ message: "Could not verify credentials" });
});

// Connect to MongoDB and set up sessions before accepting requests.
async function startServer() {
  let failureMessage = "Could not load the root .env file.";

  try {
    const envFile = new URL("../.env", import.meta.url);
    if (existsSync(envFile)) {
      process.loadEnvFile(envFile);
    }

    if (!process.env.MONGODB_URI?.trim()) {
      console.error("MONGODB_URI is missing.");
      process.exit(1);
    }

    if (!process.env.SESSION_SECRET?.trim()) {
      console.error("SESSION_SECRET is missing.");
      process.exit(1);
    }

    failureMessage = "Could not connect to MongoDB.";
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);

    failureMessage = "Could not initialize the user index.";
    await User.init();

    failureMessage = "Could not initialize sessions.";
    const sessionStore = MongoStore.create({
      client: mongoose.connection.getClient(),
      dbName: mongoose.connection.name,
    });
    await sessionStore.collectionP;

    const isProduction = process.env.NODE_ENV === "production";
    if (isProduction) {
      // Render terminates HTTPS before forwarding the request to Express.
      app.set("trust proxy", 1);
    }

    const sessionMiddleware = session({
      store: sessionStore,
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction,
      },
    });

    // API responses can contain private account data behind the Vercel rewrite.
    app.use("/api", (req, res, next) => {
      res.set("Cache-Control", "private, no-store");
      next();
    });

    // Match /listings/mine before the public /listings/:id route.
    app.use("/api/listings", createOwnerListingsRouter(sessionMiddleware));
    app.use("/api", publicRouter);
    app.use("/api/auth", sessionMiddleware, authRouter);
    app.use("/api/favourites", sessionMiddleware, favouritesRouter);
    app.use("/api/admin", sessionMiddleware, adminRouter);

    app.use(["/api/auth", "/api/favourites", "/api/listings", "/api/admin"], (error, req, res, next) => {
      if (res.headersSent) {
        return;
      }
      if (error.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON" });
      }
      res.status(500).json({ message: "Could not access session" });
    });

    const port = process.env.PORT || 5000;
    failureMessage = "Could not start the Express listener.";
    app.listen(port, (error) => {
      if (error) {
        console.error(failureMessage);
        process.exit(1);
      }
      console.log(`RentEase API is listening on port ${port}`);
    });
  } catch {
    console.error(failureMessage);
    process.exit(1);
  }
}

startServer();
