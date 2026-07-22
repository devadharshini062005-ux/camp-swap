import express from "express";
import { placeOrder, getMyOrders, getOrderById, getAllOrders } from "../controllers/orderController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", placeOrder);
router.get("/mine", getMyOrders);
router.get("/:id", getOrderById);
router.get("/", adminOnly, getAllOrders);

export default router;
