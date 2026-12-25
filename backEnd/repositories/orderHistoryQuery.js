import models from "../models/index.js";
import { PLACED_ORDER } from "../utils/orderFilters.js";

// Placed orders of one customer or one seller.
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

  const orders = await models.Order.findAll({
    where: {
      ...PLACED_ORDER,
      ...(customerId && { customer_id: customerId }),
      ...(sellerId && { seller_id: sellerId }),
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
    // Older orders have no saved price, so they use the current one.
    const items = order.orderedItems.map(({ quantity, unit_price, product }) => ({
      asin: product.asin,
      title: product.title,
      image_url: product.media?.image_url ?? null,
      categories: product.categories.map((category) => category.name),
      price: Number(unit_price ?? product.pricing?.final_price ?? 0),
      currency: product.pricing?.currency ?? "USD",
      quantity,
    }));
    const details = order.customer?.details;
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const deliveryPrice = Number(order.delivery_price ?? 0);
    const tax = Number(order.tax ?? 0);

    return {
      order_id: order.order_id,
      created_at: order.created_at,
      status: order.status,
      delivery_option: order.deliveryOption?.option_name ?? null,
      delivery_price: deliveryPrice,
      tax,
      // What the customer pays, or what the seller earns
      total: sellerId ? subtotal : subtotal + deliveryPrice + tax,
      payment_method: order.payment_method,
      contact_email: order.contact_email,
      contact_phone: order.contact_phone,
      shipping_address: order.shipping_address,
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
