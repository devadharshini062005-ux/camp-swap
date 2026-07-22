import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    title: String,   // snapshot at time of order, in case listing changes later
    price: Number,
    qty: Number,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [orderItemSchema],
    total: { type: Number, required: true },

    pickup: {
      name: String,
      college: String,
      shift: String,
      meetingSpot: String, // free-text, e.g. "Near the library entrance, Gate 2"
      phone: String,
    },

    paymentMethod: { type: String, enum: ["cash_on_pickup", "razorpay"], default: "cash_on_pickup" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    // Filled in once Razorpay is integrated:
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },

    status: {
      type: String,
      enum: ["placed", "confirmed", "delivered", "cancelled"],
      default: "placed",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
