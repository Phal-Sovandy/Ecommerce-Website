import axiosInstance from "../utils/axiosInstance";

export async function getDeliveryOptions() {
  const response = await axiosInstance.get("/orders/delivery-options");
  return response.data;
}

export async function placeOrder(details) {
  const response = await axiosInstance.post("/orders/checkout", details);
  return response.data;
}

export async function changeOrderStatus(orderId, status) {
  const response = await axiosInstance.patch(`/orders/${orderId}/status`, {
    status,
  });
  return response.data;
}

export async function getCustomerOrders(customerId) {
  const response = await axiosInstance.get(`/orders/customer/${customerId}`);
  return response.data;
}

export async function getSellerOrders(sellerId) {
  const response = await axiosInstance.get(
    `/orders/seller/${encodeURIComponent(sellerId)}`
  );
  return response.data;
}
