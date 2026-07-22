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
