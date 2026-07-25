import User from "../models/User.js";
import Listing from "../models/Listing.js";
import Order from "../models/Order.js";

// GET /api/admin/stats
export async function getStats(req, res) {
  const [activeListings, userCount, orderCount] = await Promise.all([
    Listing.countDocuments({ status: "active" }),
    User.countDocuments(),
    Order.countDocuments(),
  ]);
  res.json({ activeListings, userCount, orderCount });
}

// GET /api/admin/users
export async function getAllUsers(req, res) {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(users);
}

// DELETE /api/admin/listings/:id
export async function removeListing(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: "Listing not found" });
  await listing.deleteOne();
  res.json({ message: "Listing removed by admin" });
}

// PUT /api/admin/users/:id/ban  -- toggles ban status
export async function toggleBanUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ message: "You can't ban your own account" });
  }

  user.isBanned = !user.isBanned;
  await user.save();
  res.json({ _id: user._id, isBanned: user.isBanned });
}

// PUT /api/admin/users/:id/role  -- { role: "admin" | "student" }
export async function updateUserRole(req, res) {
  const { role } = req.body;
  if (!["student", "admin"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  user.role = role;
  await user.save();
  res.json({ _id: user._id, role: user.role });
}

// PUT /api/admin/orders/:id/status  -- { status: "placed" | "confirmed" | "delivered" | "cancelled" }
export async function updateOrderStatus(req, res) {
  const { status } = req.body;
  if (!["placed", "confirmed", "delivered", "cancelled"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });

  order.status = status;
  await order.save();
  res.json(order);
}
