import express from "express";
import {
  addToCart,
  getCart,
  removeFromCart,
  clearCart,
} from "../controllers/orderController.js";

import {
  getCustomerOrders,
  getSellerOrders,
} from "../controllers/orderHistoryController.js";
import {
  changeOrderStatus,
  checkout,
  getDeliveryOptions,
} from "../controllers/checkoutController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import { authorizeSelf } from "../middlewares/authorizeSelf.js";

const router = express.Router();
router.use(authenticate);

// Placed orders, for the profile pages
router.get(
  "/customer/:customer_id",
  authorizeRoles("customer", "admin"),
  authorizeSelf("customer_id"),
  getCustomerOrders
);
router.get(
  "/seller/:seller_id",
  authorizeRoles("seller", "admin"),
  authorizeSelf("seller_id"),
  getSellerOrders
);

// Checkout
router.get("/delivery-options", getDeliveryOptions);
router.post("/checkout", authorizeRoles("customer"), checkout);
// The order's seller is checked together with the update
router.patch(
  "/:order_id/status",
  authorizeRoles("seller", "admin"),
  changeOrderStatus
);

router.use("/cart", authorizeRoles("customer"));

// Add to cart
router.post("/cart/add", addToCart);
// Get cart for a customer
router.get("/cart/:customer_id", authorizeSelf("customer_id"), getCart);
// Remove item from cart
router.delete("/cart/remove", removeFromCart);
// Clear cart
router.delete("/cart/clear", clearCart);

export default router;
