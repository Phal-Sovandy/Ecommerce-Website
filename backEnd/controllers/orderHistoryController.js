import { queryPlacedOrders } from "../repositories/orderHistoryQuery.js";

export async function getCustomerOrders(req, res) {
  try {
    const { customer_id } = req.params;
    res.status(200).json(await queryPlacedOrders({ customerId: customer_id }));
  } catch (error) {
    console.error("Error fetching customer orders:", error.message);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
}

export async function getSellerOrders(req, res) {
  try {
    const { seller_id } = req.params;
    res.status(200).json(await queryPlacedOrders({ sellerId: seller_id }));
  } catch (error) {
    console.error("Error fetching seller orders:", error.message);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
}
