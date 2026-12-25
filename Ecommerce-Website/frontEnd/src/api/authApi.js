import axios from "../utils/axiosInstance";

export async function loginUser(identifier, password) {
  try {
    const response = await axios.post("/auth/login", { identifier, password });
    return response.data.token;
  } catch (error) {
    console.error("Error: ", error.response?.data?.message);
    throw error;
  }
}

export async function signupUser(userData) {
  const response = await axios.post("/auth/signup", userData);
  return response.data.message;
}

export async function requestPasswordReset(contact) {
  const response = await axios.post("/auth/forgot-password", { contact });
  return response.data;
}

export async function resetPassword(contact, code, newPassword) {
  try {
    const response = await axios.post("/auth/reset-password", { contact, code, newPassword });
    return response.data;
  } catch (error) {
    console.error("Reset password error:", error.response?.data?.message);
    throw error;
  }
}
