import { Op } from "sequelize";

// A customer's shopping cart is a "Processing" order that was not placed yet.
export const CART = { status: "Processing", placed_at: null };

export const PLACED_ORDER = {
  [Op.or]: [
    { placed_at: { [Op.ne]: null } },
    { status: { [Op.ne]: "Processing" } },
  ],
};
