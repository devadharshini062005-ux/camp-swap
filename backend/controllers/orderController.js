import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Listing from "../models/Listing.js";
import { sendEmail } from "../utils/sendEmail.js";

function buildConfirmationEmail(order) {
  const rows = order.items
    .map((i) => `<tr><td>${i.title}</td><td>x${i.qty}</td><td>₹${i.price * i.qty}</td></tr>`)
    .join("");
  return `
    <h2>Order confirmed!</h2>
    <p>Order ID: <strong>${order._id}</strong></p>
    <table cellpadding="6" style="border-collapse:collapse">${rows}</table>
    <p><strong>Total: ₹${order.total}</strong></p>
    <p>Pickup: ${order.pickup.college} (${order.pickup.shift} shift) — ${order.pickup.meetingSpot}</p>
  `;
}

// POST /api/orders
// Builds the order from the user's current cart, snapshots item details,
// marks listings as sold, empties the cart, and emails a confirmation.
// NOTE: paymentMethod defaults to "cash_on_pickup" for now. Once Razorpay is
// wired in, paymentStatus only flips to "paid" after /api/payment/verify confirms
// the signature -- the confirmation email should then be sent from that step instead.
export async function placeOrder(req, res) {
  const { pickup, paymentMethod = "cash_on_pickup" } = req.body;

  if (!pickup?.name || !pickup?.college || !pickup?.shift || !pickup?.meetingSpot || !pickup?.phone) {
    return res.status(400).json({ message: "Complete pickup details are required" });
  }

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
    pickup,
    paymentMethod,
    paymentStatus: "pending",
  });

  await Listing.updateMany(
    { _id: { $in: items.map((i) => i.listing) } },
    { $set: { status: "sold" } }
  );

  cart.items = [];
  await cart.save();

  sendEmail({
    to: req.user.email,
    subject: `CampusSwap order confirmed — #${order._id.toString().slice(-8).toUpperCase()}`,
    html: buildConfirmationEmail(order),
  }).catch((err) => console.error("Order confirmation email failed:", err.message));

  res.status(201).json(order);
}

// GET /api/orders/mine
export async function getMyOrders(req, res) {
  const orders = await Order.find({ buyer: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
}

// GET /api/orders/:id
export async function getOrderById(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });

  const isOwner = order.buyer.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not authorized to view this order" });
  }
  res.json(order);
}

// GET /api/orders  (admin only)
export async function getAllOrders(req, res) {
  const orders = await Order.find().populate("buyer", "name email").sort({ createdAt: -1 });
  res.json(orders);
}
