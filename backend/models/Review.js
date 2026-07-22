import mongoose from "mongoose";

// A review is left by the buyer for the seller after an order is marked "delivered".
// User.trustScore is recalculated from the average of all reviews (see controllers/reviewController.js).
const reviewSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model("Review", reviewSchema);
