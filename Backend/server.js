import express from "express";

const app = express();
const port = process.env.PORT || 5000;

app.get("/api/health", (req, res) => {
  res.json({ message: "RentEase API is running" });
});

app.listen(port, () => {
  console.log(`RentEase API is listening on port ${port}`);
});
