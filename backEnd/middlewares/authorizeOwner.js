import models from "../models/index.js";

function sellsProduct(sellerId, asin) {
  return models.ProductSeller.findOne({ where: { seller_id: sellerId, asin } });
}

// Allows admins, or a seller of the product in :asin.
export async function authorizeProductOwner(req, res, next) {
  try {
    const { id, role } = req.user;
    if (role === "admin") return next();
    if (role === "seller" && (await sellsProduct(id, req.params.asin))) {
      return next();
    }
    return res
      .status(403)
      .json({ message: "Access denied: this is not your product." });
  } catch (error) {
    console.error("Product ownership check failed:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
}

// Allows admins, the customer who wrote the review in :review_id,
// or a seller of the reviewed product.
export async function authorizeReviewOwner(req, res, next) {
  try {
    const { id, role } = req.user;
    if (role === "admin") return next();

    const review = await models.CustomerReview.findByPk(req.params.review_id);
    if (!review) return res.status(404).json({ error: "Review not found" });

    const allowed =
      role === "customer"
        ? String(review.customer_id) === String(id)
        : role === "seller" && (await sellsProduct(id, review.asin));

    if (allowed) return next();
    return res
      .status(403)
      .json({ message: "Access denied: you cannot change this review." });
  } catch (error) {
    console.error("Review ownership check failed:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
}
