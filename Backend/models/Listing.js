import mongoose from "mongoose";

const listingSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  type: { type: String, required: true },
  city: { type: String, required: true },
  area: { type: String, required: true },
  university: { type: String, required: true },
  rent: { type: Number, required: true, min: 0 },
  available: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: "Available rooms must be a whole number.",
    },
  },
  image: String,
  amenities: { type: [String], default: [] },
  houseRules: { type: [String], default: [] },
  description: String,
  topPhoto: String,
  bottomPhoto: String,
});

export default mongoose.model("Listing", listingSchema);
