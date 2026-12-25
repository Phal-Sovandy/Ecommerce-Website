import express from "express";
import {
  addToCart,
  getCart,
  removeFromCart,
  clearCart,
} from "../controllers/orderController.js";

import { authenticate } from "../middlewares/authenticate.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import { authorizeSelf } from "../middlewares/authorizeSelf.js";

const router = express.Router();
router.use(authenticate, authorizeRoles("customer"));

// Add to cart
router.post("/cart/add", addToCart);
// Get cart for a customer
router.get("/cart/:customer_id", authorizeSelf("customer_id"), getCart);
// Remove item from cart
router.delete("/cart/remove", removeFromCart);
// Clear cart
router.delete("/cart/clear", clearCart);

export default router;
