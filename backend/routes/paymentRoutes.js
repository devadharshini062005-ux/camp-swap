import express from "express";
import { createRazorpayOrder, verifyPayment } from "../controllers/paymentController.js";
import { protect } from "../middleware/authMiddleware.js"; // your existing JWT auth middleware

const router = express.Router();

router.use(protect);
router.post("/create-order", createRazorpayOrder);
router.post("/verify", verifyPayment);

export default router;