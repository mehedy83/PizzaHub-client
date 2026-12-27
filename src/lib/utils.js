import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs) => twMerge(clsx(inputs));

export const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? String(value)
    : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

export const formatPrice = (value) =>
  `$${Number(value || 0).toFixed(2)}`;

// Overview endpoints may nest stats under overview/stats/data — normalize.
export const pickStats = (data) =>
  data?.overview || data?.stats || data?.data || data || {};

export const pick = (obj, keys, fallback = 0) => {
  for (const k of keys) if (obj?.[k] !== undefined && obj?.[k] !== null) return obj[k];
  return fallback;
};

// Order records may populate item/customer/vendor or flatten fields.
export const orderItemName = (o) =>
  o?.itemName || o?.item?.itemName || o?.itemId?.itemName || o?.menuItem?.itemName || "Pizza item";
export const orderItemImage = (o) =>
  o?.itemImage || o?.image || o?.item?.images?.[0] || o?.itemId?.images?.[0] || o?.menuItem?.images?.[0] || "";
export const orderVendor = (o) =>
  o?.businessName || o?.vendorName || o?.vendor?.businessName || o?.vendor?.name || o?.vendorId?.businessName || o?.vendorId?.name || "PizzaHub vendor";
export const orderCustomer = (o) =>
  o?.customerName || o?.customer?.name || o?.customerId?.name || "Customer";
export const orderCustomerEmail = (o) =>
  o?.customerEmail || o?.customer?.email || o?.customerId?.email || "";
