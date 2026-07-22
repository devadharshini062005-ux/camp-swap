import express from "express";
import { getStats, getAllUsers, removeListing } from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/stats", getStats);
router.get("/users", getAllUsers);
router.delete("/listings/:id", removeListing);

export default router;
