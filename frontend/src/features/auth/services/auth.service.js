import { AUTH_ENDPOINTS } from "../../../api/api.config.js";
import apiClient, { tokenStorage } from "../../../api/axios.js";

export const extractApiError = (error, fallback = "Something went wrong") => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (Array.isArray(error?.response?.data?.errors) && error.response.data.errors[0]?.msg) {
    return error.response.data.errors[0].msg;
  }
  if (error?.message === "Network Error") {
    return "Unable to reach the server. Please check your connection and try again.";
  }
  return error?.message || fallback;
};

const normalizeAuthPayload = ({ name, email, password, phone }) => ({
  name: name.trim(),
  email: email.trim().toLowerCase(),
  password,
  ...(phone?.trim() ? { phone: phone.trim() } : {}),
});

export const registerAdmin = async (payload) => {
  const response = await apiClient.post(
    AUTH_ENDPOINTS.ADMIN_REGISTER,
    normalizeAuthPayload(payload)
  );
  return response.data;
};

export const registerDealer = async (payload) => {
  const response = await apiClient.post(
    AUTH_ENDPOINTS.DEALER_REGISTER,
    normalizeAuthPayload(payload)
  );
  return response.data;
};

export const loginUser = async ({ email, password, role }) => {
  const response = await apiClient.post(AUTH_ENDPOINTS.LOGIN, {
    email: email.trim().toLowerCase(),
    password,
    ...(role ? { role } : {}),
  });

  const { user, accessToken } = response.data;
  if (accessToken) {
    tokenStorage.setAccessToken(accessToken);
  }
  if (user) {
    tokenStorage.setUser(user);
  }

  return response.data;
};

export const loginAdmin = (credentials) =>
  loginUser({ ...credentials, role: "admin" });

export const loginDealer = (credentials) =>
  loginUser({ ...credentials, role: "dealer" });

export const refreshSession = async () => {
  const response = await apiClient.post(AUTH_ENDPOINTS.REFRESH);
  const { accessToken } = response.data;
  if (accessToken) {
    tokenStorage.setAccessToken(accessToken);
  }
  return response.data;
};

export const fetchCurrentUser = async () => {
  const response = await apiClient.get(AUTH_ENDPOINTS.ME);
  return response.data;
};

export const logout = async () => {
  try {
    const response = await apiClient.post(AUTH_ENDPOINTS.LOGOUT);
    return response.data;
  } finally {
    tokenStorage.clear();
  }
};

export const getStoredSession = () => ({
  user: tokenStorage.getUser(),
  accessToken: tokenStorage.getAccessToken(),
});

const authService = {
  registerAdmin,
  registerDealer,
  loginUser,
  loginAdmin,
  loginDealer,
  refreshSession,
  fetchCurrentUser,
  logout,
  getStoredSession,
  extractApiError,
};

export default authService;
