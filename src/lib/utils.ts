// src/lib/utils.ts

import { NextResponse } from "next/server";
import { ApiResponse } from "@/types";

// ─── API Response Helpers ──────────────────────────────────────────────────────

export function successResponse<T>(
  data: T,
  message = "Success",
  status = 200,
): NextResponse<ApiResponse<T>> {
  return NextResponse.json({ success: true, message, data }, { status });
}

export function errorResponse(
  message: string,
  status = 500,
): NextResponse<ApiResponse> {
  return NextResponse.json(
    { success: false, message, error: message },
    { status },
  );
}

// ─── Price Formatter ───────────────────────────────────────────────────────────

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

// ─── Cart Total Calculator ─────────────────────────────────────────────────────

export function calculateCartTotal(
  items: { price: number; quantity: number }[],
): number {
  return parseFloat(
    items.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2),
  );
}

// ─── Pagination Helper ─────────────────────────────────────────────────────────

export function getPaginationParams(searchParams: URLSearchParams): {
  page: number;
  limit: number;
  skip: number;
} {
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
  const limit = Math.min(50, parseInt(searchParams.get("limit") || "12"));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

// ─── MongoDB ID Validator ──────────────────────────────────────────────────────

export function isValidObjectId(id: string): boolean {
  return /^[a-f\d]{24}$/i.test(id);
}

// ─── Class Name Merger (Tailwind safe) ────────────────────────────────────────

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
