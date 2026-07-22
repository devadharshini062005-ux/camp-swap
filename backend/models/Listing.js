import mongoose from "mongoose";
import { COLLEGES, SHIFTS } from "../config/constants.js";

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ["Textbooks", "Electronics", "Hostel Essentials", "Cycles", "Stationery", "Sports Gear"],
    },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: "" },

    college: { type: String, required: true, enum: COLLEGES },
    shift: { type: String, required: true, enum: SHIFTS },

    barter: { type: Boolean, default: false },

    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Unique feature: listings auto-archive once this date passes (see utils/archiveExpiredListings.js)
    expiresAt: { type: Date, required: true },
    status: { type: String, enum: ["active", "sold", "archived"], default: "active" },
  },
  { timestamps: true }
);

listingSchema.index({ title: "text", description: "text" });

export default mongoose.model("Listing", listingSchema);
