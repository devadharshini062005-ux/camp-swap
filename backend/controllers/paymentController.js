import crypto from "crypto";
import { getRazorpay } from "../config/razorpay.js";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Listing from "../models/Listing.js";


// POST /api/payment/create-order
// Computes the total server-side -- never trust an amount sent from the browser.
export async function createRazorpayOrder(req, res) {
  const cart = await Cart.findOne({ user: req.user._id }).populate("items.listing");
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: "Your cart is empty" });
  }

  const total = cart.items.reduce((sum, i) => sum + i.listing.price * i.qty, 0);
  if (total <= 0) {
    return res.status(400).json({ message: "Cart total must be greater than zero" });
  }

  const razorpay = getRazorpay();

  try {
    
    const order = await razorpay.orders.create({
      amount: Math.round(total * 100), // Razorpay wants paise, not rupees
      currency: "INR",
      receipt: `ord_${Date.now()}_${req.user._id.toString().slice(-8)}`,
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("Razorpay order creation failed:", err);
    res.status(500).json({ message: "Could not start payment. Please try again." });
  }
}

// POST /api/payment/verify
// The step that actually matters for security: recompute the signature ourselves
// from the key secret. Only create the real Order if it matches.
export async function verifyPayment(req, res) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, shipping } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ message: "Missing payment verification fields" });
  }

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return res.status(400).json({ message: "Payment verification failed — signature mismatch" });
  }

  // Signature confirmed real -- now (and only now) build the actual order.
  const cart = await Cart.findOne({ user: req.user._id }).populate("items.listing");
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: "Your cart is empty" });
  }

  const items = cart.items.map((i) => ({
    listing: i.listing._id,
    title: i.listing.title,
    price: i.listing.price,
    qty: i.qty,
  }));
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const order = await Order.create({
    buyer: req.user._id,
    items,
    total,
    shipping,
    paymentMethod: "razorpay",
    paymentStatus: "paid",
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
  });

  await Listing.updateMany(
    { _id: { $in: items.map((i) => i.listing) } },
    { $set: { status: "sold" } }
  );

  cart.items = [];
  await cart.save();

  res.status(201).json(order);
}