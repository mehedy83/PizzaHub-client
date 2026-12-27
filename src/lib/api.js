import { authClient } from "./auth-client";

// Production: relative URLs go through the Next.js rewrite proxy
// (first-party cookies). Local dev uses the local server directly.
const envUrl = process.env.NEXT_PUBLIC_API_URL;
const API_URL = envUrl && envUrl.includes("localhost") ? envUrl : "";

// Private APIs are protected with JWT validation on the server,
// so attach the BetterAuth JWT as a Bearer token.
const getToken = async () => {
  try {
    const { data } = await authClient.token();
    return data?.token;
  } catch {
    return undefined;
  }
};

export const request = async (path, { method = "GET", body, auth = false } = {}) => {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Could not reach the PizzaHub server. Please try again shortly.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }
  // Server wraps payloads in { success, data }. Add friendly aliases
  // so pages can use .items / .item / .orders / .overview etc.
  if (data && typeof data === "object" && "data" in data) {
    if (Array.isArray(data.data)) {
      data.items ??= data.data;
      data.orders ??= data.data;
      data.users ??= data.data;
      data.transactions ??= data.data;
      data.categories ??= data.data;
      data.favorites ??= data.data;
    } else if (data.data && typeof data.data === "object") {
      data.item ??= data.data;
      data.overview ??= data.data;
      data.profile ??= data.data;
      data.order ??= data.data;
      if (data.data.url) data.url ??= data.data.url;
    }
  }
  return data;
};

const qs = (params = {}) => {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );
  const s = new URLSearchParams(clean).toString();
  return s ? `?${s}` : "";
};

export const api = {
  // Public
  getMenu: (params) => request(`/api/menu${qs(params)}`),
  getCategories: () => request("/api/categories"),
  // Private item + ordering
  getMenuItem: (id) => request(`/api/menu/${id}`, { auth: true }),
  placeOrder: (body) => request("/api/orders", { method: "POST", body, auth: true }),
  addReview: (id, body) => request(`/api/menu/${id}/reviews`, { method: "POST", body, auth: true }),
  // Vendor
  createMenuItem: (body) => request("/api/menu", { method: "POST", body, auth: true }),
  getVendorMenu: () => request("/api/vendor/menu", { auth: true }),
  updateMenuItem: (id, body) => request(`/api/menu/${id}`, { method: "PATCH", body, auth: true }),
  deleteMenuItem: (id) => request(`/api/menu/${id}`, { method: "DELETE", auth: true }),
  setAvailability: (id, isAvailable) =>
    request(`/api/menu/${id}/availability`, { method: "PATCH", body: { isAvailable }, auth: true }),
  getVendorOrders: () => request("/api/vendor/orders", { auth: true }),
  setOrderStatus: (id, status) =>
    request(`/api/orders/${id}/status`, { method: "PATCH", body: { status }, auth: true }),
  getVendorOverview: () => request("/api/vendor/overview", { auth: true }),
  subscriptionCheckout: () => request("/api/subscription/checkout", { method: "POST", body: {}, auth: true }),
  subscriptionCancel: () => request("/api/subscription/cancel", { method: "POST", body: {}, auth: true }),
  // Customer
  getCustomerOrders: () => request("/api/customer/orders", { auth: true }),
  cancelOrder: (id) => request(`/api/orders/${id}/cancel`, { method: "PATCH", body: {}, auth: true }),
  getCustomerOverview: () => request("/api/customer/overview", { auth: true }),
  getFavorites: () => request("/api/customer/favorites", { auth: true }),
  addFavorite: (itemId) => request("/api/customer/favorites", { method: "POST", body: { itemId }, auth: true }),
  removeFavorite: (itemId) => request(`/api/customer/favorites/${itemId}`, { method: "DELETE", auth: true }),
  // Admin
  getAdminOverview: () => request("/api/admin/overview", { auth: true }),
  getAdminUsers: (params) => request(`/api/admin/users${qs(params)}`, { auth: true }),
  blockUser: (id, isBlocked) =>
    request(`/api/admin/users/${id}/block`, { method: "PATCH", body: { isBlocked }, auth: true }),
  getAdminMenu: (params) => request(`/api/admin/menu${qs(params)}`, { auth: true }),
  setAdminMenuStatus: (id, status) =>
    request(`/api/admin/menu/${id}/status`, { method: "PATCH", body: { status }, auth: true }),
  deleteAdminMenuItem: (id) => request(`/api/admin/menu/${id}`, { method: "DELETE", auth: true }),
  getTransactions: () => request("/api/admin/transactions", { auth: true }),
  // Profile
  getProfile: () => request("/api/profile", { auth: true }),
  updateProfile: (body) => request("/api/profile", { method: "PATCH", body, auth: true }),
};
