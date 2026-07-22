import Listing from "../models/Listing.js";

// GET /api/listings
// Supports query params: search, category, hostel, barter=true
export async function getListings(req, res) {
  const { search, category, college, shift, barter } = req.query;

  const filter = { status: "active" };
  if (category && category !== "All") filter.category = category;
  if (college && college !== "All") filter.college = college;
  if (shift && shift !== "All") filter.shift = shift;
  if (barter === "true") filter.barter = true;
  if (search) filter.$text = { $search: search };

  const listings = await Listing.find(filter).populate("seller", "name trustScore").sort({ createdAt: -1 });
  res.json(listings);
}

// GET /api/listings/:id
export async function getListingById(req, res) {
  const listing = await Listing.findById(req.params.id).populate("seller", "name trustScore hostel");
  if (!listing) return res.status(404).json({ message: "Listing not found" });
  res.json(listing);
}

// POST /api/listings
export async function createListing(req, res) {
  const { title, description, category, price, image, college, shift, barter, expiresAt } = req.body;

  if (!title || !description || !category || !price || !college || !shift || !expiresAt) {
    return res.status(400).json({ message: "Missing required listing fields" });
  }

  const listing = await Listing.create({
    title,
    description,
    category,
    price,
    image,
    college,
    shift,
    barter: !!barter,
    expiresAt,
    seller: req.user._id,
  });

  res.status(201).json(listing);
}

// PUT /api/listings/:id  -- only the seller (or admin) can edit
export async function updateListing(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: "Listing not found" });

  const isOwner = listing.seller.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not authorized to edit this listing" });
  }

  Object.assign(listing, req.body);
  const updated = await listing.save();
  res.json(updated);
}

// DELETE /api/listings/:id -- only the seller (or admin) can delete
export async function deleteListing(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: "Listing not found" });

  const isOwner = listing.seller.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Not authorized to delete this listing" });
  }

  await listing.deleteOne();
  res.json({ message: "Listing removed" });
}

// GET /api/listings/mine/all -- current user's own listings (active + archived)
export async function getMyListings(req, res) {
  const listings = await Listing.find({ seller: req.user._id }).sort({ createdAt: -1 });
  res.json(listings);
}
