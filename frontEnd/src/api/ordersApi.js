import axiosInstance from "../utils/axiosInstance";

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
