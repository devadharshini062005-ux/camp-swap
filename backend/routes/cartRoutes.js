import express from "express";
import { getCart, addToCart, updateCartItem, removeFromCart } from "../controllers/cartController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect); // every cart route requires login

router.get("/", getCart);
router.post("/", addToCart);
router.put("/:listingId", updateCartItem);
router.delete("/:listingId", removeFromCart);

export default router;
