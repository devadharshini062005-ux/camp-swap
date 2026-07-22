import Message from "../models/Message.js";

// GET /api/messages/:listingId/:otherUserId -- the full thread between two users about one listing
export async function getThread(req, res) {
  const { listingId, otherUserId } = req.params;
  const me = req.user._id;

  const messages = await Message.find({
    listing: listingId,
    $or: [
      { sender: me, recipient: otherUserId },
      { sender: otherUserId, recipient: me },
    ],
  }).sort({ createdAt: 1 });

  res.json(messages);
}

// GET /api/messages -- list of threads (grouped by listing + other user) for the sidebar
export async function getMyThreads(req, res) {
  const me = req.user._id;
  const messages = await Message.find({ $or: [{ sender: me }, { recipient: me }] })
    .populate("listing", "title")
    .populate("sender", "name")
    .populate("recipient", "name")
    .sort({ createdAt: -1 });

  // Collapse into unique threads, keeping the most recent message per thread
  const seen = new Map();
  for (const m of messages) {
    const other = m.sender._id.toString() === me.toString() ? m.recipient : m.sender;
    const key = `${m.listing._id}_${other._id}`;
    if (!seen.has(key)) {
      seen.set(key, { listing: m.listing, otherUser: other, lastMessage: m.text, at: m.createdAt });
    }
  }
  res.json(Array.from(seen.values()));
}

// POST /api/messages  { listingId, recipientId, text }
export async function sendMessage(req, res) {
  const { listingId, recipientId, text } = req.body;
  if (!listingId || !recipientId || !text?.trim()) {
    return res.status(400).json({ message: "listingId, recipientId, and text are required" });
  }

  const message = await Message.create({
    listing: listingId,
    sender: req.user._id,
    recipient: recipientId,
    text: text.trim(),
  });

  res.status(201).json(message);
}
