// src/types/index.ts

import { Role, OrderStatus, ProductCategory } from "@/constants";

// ─── User ─────────────────────────────────────────────────────────────────────

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password?: string; // never send to client
  role: Role;
  avatar?: string;
  isBanned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IUserPublic extends Omit<IUser, "password"> {}

// ─── Product ──────────────────────────────────────────────────────────────────

export interface IProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  images: string[]; // Cloudinary URLs
  stock: number;
  rating: number;
  numReviews: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

export interface ICartItem {
  product: IProduct;
  quantity: number;
}

export interface ICart {
  items: ICartItem[];
  totalPrice: number;
  totalItems: number;
}

// ─── Order ────────────────────────────────────────────────────────────────────

export interface IOrderItem {
  product: string; // Product ID
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface IShippingAddress {
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface IOrder {
  _id: string;
  user: string; // User ID
  items: IOrderItem[];
  shippingAddress: IShippingAddress;
  status: OrderStatus;
  totalPrice: number;
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── API Response ─────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}

// ─── NextAuth Session Extension ───────────────────────────────────────────────

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: Role;
      avatar?: string;
    };
  }

  interface User {
    id: string;
    role: Role;
    avatar?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    avatar?: string;
  }
}
