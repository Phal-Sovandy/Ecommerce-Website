import { Op } from "sequelize";
import models from "../models/index.js";

// "Processing" orders are the customers' shopping carts, not placed orders.
const PLACED = { [Op.ne]: "Processing" };

// Placed orders of one customer, or the ones containing a seller's products.
// For a seller, only that seller's own items are returned.
export async function queryPlacedOrders({ customerId, sellerId }) {
  const productIncludes = [
    { model: models.Media, as: "media", attributes: ["image_url"] },
    {
      model: models.Pricing,
      as: "pricing",
      attributes: ["final_price", "currency"],
    },
    {
      model: models.Category,
      as: "categories",
      attributes: ["name"],
      through: { attributes: [] },
    },
  ];
  if (sellerId) {
    productIncludes.push({
      model: models.ProductSeller,
      where: { seller_id: sellerId },
      required: true,
    });
  }

  const orders = await models.Order.findAll({
    where: {
      status: PLACED,
      ...(customerId && { customer_id: customerId }),
    },
    include: [
      {
        model: models.OrderedItem,
        as: "orderedItems",
        required: true,
        include: [
          {
            model: models.Product,
            as: "product",
            attributes: ["asin", "title"],
            required: true,
            include: productIncludes,
          },
        ],
      },
      {
        model: models.DeliveryOption,
        as: "deliveryOption",
        attributes: ["option_name"],
      },
      {
        model: models.Customer,
        as: "customer",
        attributes: ["customer_id", "username"],
        include: [
          {
            model: models.CustomerDetail,
            as: "details",
            attributes: ["first_name", "last_name", "profile_picture"],
          },
        ],
      },
    ],
    order: [["created_at", "DESC"]],
  });

  return orders.map((order) => {
    // Prices are the current ones: the price paid is not stored with an order.
    const items = order.orderedItems.map(({ quantity, product }) => ({
      asin: product.asin,
      title: product.title,
      image_url: product.media?.image_url ?? null,
      categories: product.categories.map((category) => category.name),
      price: Number(product.pricing?.final_price ?? 0),
      currency: product.pricing?.currency ?? "USD",
      quantity,
    }));
    const details = order.customer?.details;

    return {
      order_id: order.order_id,
      created_at: order.created_at,
      status: order.status,
      delivery_option: order.deliveryOption?.option_name ?? null,
      total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      items,
      ...(sellerId && {
        customer: {
          customer_id: order.customer_id,
          name:
            [details?.first_name, details?.last_name]
              .filter(Boolean)
              .join(" ") || order.customer?.username,
          profile_picture: details?.profile_picture ?? null,
        },
      }),
    };
  });
}
