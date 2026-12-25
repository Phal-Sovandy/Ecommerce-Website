import models from "../models/index.js";
import { sequelize } from "../config/database.js";
import { CART } from "../utils/orderFilters.js";
import { canChangeStatus, splitTotals, toCents } from "../utils/orderRules.js";

// An error whose message can be shown to the user.
export class OrderError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function queryDeliveryOptions() {
  return models.DeliveryOption.findAll({ order: [["price", "ASC"]] });
}

// Turns the cart into one order per seller and empties the cart.
export async function placeOrder(customerId, details) {
  return sequelize.transaction(async (transaction) => {
    // The lock makes a second click wait, then find an empty cart.
    const cart = await models.Order.findOne({
      where: { customer_id: customerId, ...CART },
      lock: transaction.LOCK.UPDATE,
      transaction,
    });
    const items = cart
      ? await models.OrderedItem.findAll({
          where: { order_id: cart.order_id },
          order: [["asin", "ASC"]],
          lock: transaction.LOCK.UPDATE,
          transaction,
        })
      : [];
    if (items.length === 0) throw new OrderError(400, "Your cart is empty.");

    const delivery = await models.DeliveryOption.findByPk(details.deliveryId, {
      transaction,
    });
    if (!delivery) throw new OrderError(400, "Choose a delivery option.");

    const products = await models.Product.findAll({
      where: { asin: items.map((item) => item.asin) },
      include: [
        { model: models.Pricing, as: "pricing", attributes: ["final_price"] },
        { model: models.ProductSeller, attributes: ["seller_id"] },
      ],
      transaction,
    });
    const productByAsin = new Map(products.map((p) => [p.asin, p]));

    const linesBySeller = new Map();
    for (const { asin, quantity } of items) {
      const product = productByAsin.get(asin);
      const price = product?.pricing?.final_price;
      const sellerId = product?.ProductSellers
        .map((s) => s.seller_id)
        .sort()[0];
      if (
        price == null ||
        !sellerId ||
        quantity < 1 ||
        product.availability?.trim().toLowerCase() === "out of stock"
      ) {
        throw new OrderError(
          409,
          `"${product?.title ?? asin}" is not available. Please remove it from your cart.`
        );
      }
      if (!linesBySeller.has(sellerId)) linesBySeller.set(sellerId, []);
      linesBySeller.get(sellerId).push({ asin, quantity, unit_price: price });
    }

    const groups = [...linesBySeller];
    const totals = splitTotals(
      groups.map(([, lines]) =>
        lines.reduce((sum, l) => sum + toCents(l.unit_price) * l.quantity, 0)
      ),
      toCents(delivery.price)
    );
    if (totals.total !== toCents(details.expectedTotal)) {
      throw new OrderError(
        409,
        "Prices or your cart have changed. Please check the new total and try again."
      );
    }

    const now = new Date();
    const orderIds = [];
    for (const [i, [sellerId, lines]] of groups.entries()) {
      const order = await models.Order.create(
        {
          customer_id: customerId,
          seller_id: sellerId,
          delivery_id: delivery.delivery_id,
          status: "Processing",
          placed_at: now,
          payment_method: details.paymentMethod,
          delivery_price: totals.orders[i].delivery / 100,
          tax: totals.orders[i].tax / 100,
          contact_email: details.email,
          contact_phone: details.phone,
          shipping_address: details.address,
        },
        { transaction }
      );
      await models.OrderedItem.bulkCreate(
        lines.map((line) => ({ order_id: order.order_id, ...line })),
        { transaction }
      );
      orderIds.push(order.order_id);
    }

    await models.OrderedItem.destroy({
      where: { order_id: cart.order_id },
      transaction,
    });
    return { order_ids: orderIds, total: totals.total / 100 };
  });
}

export async function updateOrderStatus(orderId, user, status) {
  return sequelize.transaction(async (transaction) => {
    const order = await models.Order.findByPk(orderId, {
      lock: transaction.LOCK.UPDATE,
      transaction,
    });
    const isCart = order?.status === "Processing" && !order.placed_at;
    const isOwner = user.role === "admin" || order?.seller_id === user.id;
    if (!order || isCart || !isOwner) {
      throw new OrderError(404, "Order not found.");
    }
    if (!canChangeStatus(order.status, status)) {
      throw new OrderError(
        409,
        `An order that is ${order.status} cannot be changed to ${status}.`
      );
    }
    await order.update({ status }, { transaction });
    return { order_id: order.order_id, status };
  });
}
