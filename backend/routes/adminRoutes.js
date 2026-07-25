import express from "express";
import {
  getStats,
  getAllUsers,
  removeListing,
  toggleBanUser,
  updateUserRole,
  updateOrderStatus,
} from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/stats", getStats);
router.get("/users", getAllUsers);
router.delete("/listings/:id", removeListing);
router.put("/users/:id/ban", toggleBanUser);
router.put("/users/:id/role", updateUserRole);
router.put("/orders/:id/status", updateOrderStatus);

export default router;
