import express from "express";
import {
  getAllWishlists,
  getWishlistByCustomerId,
  addProductToWishlist,
  removeProductFromWishlist,
  deleteWishlist,
} from "../controllers/wishlistController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import { authorizeSelf } from "../middlewares/authorizeSelf.js";

const wishlistRouter = express.Router();
wishlistRouter.use(authenticate);
wishlistRouter.use(authorizeRoles("customer", "admin"));

// Get all wishlists
wishlistRouter.get("/", authorizeRoles("admin"), getAllWishlists);

// Get all products in wishlist by customer_id
wishlistRouter.get("/:customerId", authorizeSelf("customerId"), getWishlistByCustomerId);

// Add product to wishlist
wishlistRouter.post("/:customerId/products", authorizeSelf("customerId"), addProductToWishlist);

// Remove product from wishlist
wishlistRouter.delete("/:customerId/products/:asin", authorizeSelf("customerId"), removeProductFromWishlist);

// Delete entire wishlist for a customer
wishlistRouter.delete("/:customerId", authorizeSelf("customerId"), deleteWishlist);

export default wishlistRouter;
