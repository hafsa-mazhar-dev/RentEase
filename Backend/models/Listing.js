import mongoose from "mongoose";

const listingSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  // Existing samples have no owner or status.
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"] },
  rejectionReason: String,
  isDeleted: {
    type: Boolean,
    default: false,
  },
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

// Only approved properties and the original ownerless samples are public.
export const publicListingFilter = {
  // Older listings may not have an isDeleted field.
  isDeleted: { $ne: true },
  $or: [
    { status: "Approved" },
    { owner: { $exists: false }, status: { $exists: false } },
  ],
};

export default mongoose.model("Listing", listingSchema);
