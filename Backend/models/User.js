import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  phone: { type: String, required: true, trim: true },
  role: { type: String, required: true, enum: ["student", "owner", "admin"] },
  passwordHash: { type: String, required: true, select: false },
  favourites: {
    type: [String],
    default: [],
  },
});

export default mongoose.model("User", userSchema);
