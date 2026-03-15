// src/constants/index.ts

export const ROLES = {
  ADMIN: "admin",
  USER: "user",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ORDER_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const PRODUCT_CATEGORIES = [
  "Electronics",
  "Clothing",
  "Books",
  "Home & Garden",
  "Sports",
  "Toys",
  "Beauty",
  "Automotive",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 12,
} as const;

export const API_ROUTES = {
  PRODUCTS: "/api/products",
  ORDERS: "/api/orders",
  USERS: "/api/users",
  AUTH: "/api/auth",
} as const;

export const PROTECTED_ROUTES = {
  ADMIN: "/admin",
  USER: "/user",
} as const;
