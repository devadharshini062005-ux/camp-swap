import Cart from "../models/Cart.js";
import Listing from "../models/Listing.js";

// GET /api/cart
export async function getCart(req, res) {
  let cart = await Cart.findOne({ user: req.user._id }).populate("items.listing");
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  res.json(cart);
}

// POST /api/cart  { listingId, qty }
export async function addToCart(req, res) {
  const { listingId, qty = 1 } = req.body;

  const listing = await Listing.findById(listingId);
  if (!listing || listing.status !== "active") {
    return res.status(404).json({ message: "Listing not available" });
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = new Cart({ user: req.user._id, items: [] });

  const existing = cart.items.find((i) => i.listing.toString() === listingId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.items.push({ listing: listingId, qty });
  }

  await cart.save();
  await cart.populate("items.listing");
  res.status(201).json(cart);
}

// PUT /api/cart/:listingId  { qty }
export async function updateCartItem(req, res) {
  const { qty } = req.body;
  if (qty < 1) return res.status(400).json({ message: "Quantity must be at least 1" });

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: "Cart not found" });

  const item = cart.items.find((i) => i.listing.toString() === req.params.listingId);
  if (!item) return res.status(404).json({ message: "Item not in cart" });

  item.qty = qty;
  await cart.save();
  await cart.populate("items.listing");
  res.json(cart);
}

// DELETE /api/cart/:listingId
export async function removeFromCart(req, res) {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: "Cart not found" });

  cart.items = cart.items.filter((i) => i.listing.toString() !== req.params.listingId);
  await cart.save();
  await cart.populate("items.listing");
  res.json(cart);
}
