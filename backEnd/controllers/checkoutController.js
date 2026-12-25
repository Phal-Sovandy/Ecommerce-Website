import {
  OrderError,
  placeOrder,
  queryDeliveryOptions,
  updateOrderStatus,
} from "../repositories/checkoutQuery.js";
import { PAYMENT_METHODS } from "../utils/orderRules.js";

function sendError(res, error, message) {
  if (error instanceof OrderError) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error(`${message}:`, error.message);
  return res.status(500).json({ message });
}

export async function getDeliveryOptions(req, res) {
  try {
    res.status(200).json(await queryDeliveryOptions());
  } catch (error) {
    sendError(res, error, "Failed to fetch delivery options");
  }
}

export async function checkout(req, res) {
  const body = req.body ?? {};
  const text = (value) => (typeof value === "string" ? value.trim() : "");
  const details = {
    deliveryId: Number(body.delivery_id),
    expectedTotal: Number(body.expected_total),
    paymentMethod: text(body.payment_method),
    email: text(body.email),
    phone: text(body.phone),
    address: text(body.address),
  };

  let problem;
  if (!Number.isInteger(details.deliveryId)) problem = "Choose a delivery option.";
  else if (!PAYMENT_METHODS.includes(details.paymentMethod))
    problem = "Choose a payment method.";
  else if (!/^\S+@\S+$/.test(details.email) || details.email.length > 255)
    problem = "Enter a valid email.";
  else if (!/^0\d{8,9}$/.test(details.phone))
    problem = "Enter a valid phone number.";
  else if (!details.address || details.address.length > 500)
    problem = "Enter a delivery address of up to 500 characters.";
  if (problem) return res.status(400).json({ message: problem });

  try {
    res.status(201).json(await placeOrder(req.user.id, details));
  } catch (error) {
    sendError(res, error, "Failed to place the order");
  }
}

export async function changeOrderStatus(req, res) {
  const orderId = Number(req.params.order_id);
  if (!Number.isSafeInteger(orderId)) {
    return res.status(404).json({ message: "Order not found." });
  }
  try {
    res
      .status(200)
      .json(await updateOrderStatus(orderId, req.user, req.body?.status));
  } catch (error) {
    sendError(res, error, "Failed to update the order");
  }
}
