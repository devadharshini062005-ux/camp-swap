import express from "express";
import { getThread, getMyThreads, sendMessage } from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getMyThreads);
router.get("/:listingId/:otherUserId", getThread);
router.post("/", sendMessage);

export default router;
