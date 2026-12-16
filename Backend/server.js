import express from "express";
import mongoose from "mongoose";

const app = express();

app.get("/api/health", (req, res) => {
  res.json({ message: "RentEase API is running" });
});

async function startServer() {
  let failureMessage = "Could not load the root .env file.";

  try {
    process.loadEnvFile(new URL("../.env", import.meta.url));
    if (!process.env.MONGODB_URI) {
      console.error("MONGODB_URI is missing.");
      process.exit(1);
    }

    failureMessage = "Could not connect to MongoDB.";
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);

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
