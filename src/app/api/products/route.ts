// src/app/api/products/route.ts

import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import {
  successResponse,
  errorResponse,
  getPaginationParams,
} from "@/lib/utils";
import { ROLES, PRODUCT_CATEGORIES } from "@/constants";

// Product validation schema
const productSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().min(10).max(2000),
  price: z.number().positive("Price must be positive"),
  category: z.enum(PRODUCT_CATEGORIES),
  images: z.array(z.string().url()).min(1, "At least one image required"),
  stock: z.number().int().min(0),
});

// ─── GET /api/products ─────────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const { page, limit, skip } = getPaginationParams(searchParams);

    // Filter params
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const minPrice = parseFloat(searchParams.get("minPrice") || "0");
    const maxPrice = parseFloat(searchParams.get("maxPrice") || "999999");
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const order = searchParams.get("order") === "asc" ? 1 : -1;

    // Dynamic query build করা
    const query: Record<string, unknown> = {
      price: { $gte: minPrice, $lte: maxPrice },
    };

    if (search) {
      // Text index ব্যবহার করে full-text search
      query.$text = { $search: search };
    }

    if (category) {
      query.category = category;
    }

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort({ [sortBy]: order })
        .skip(skip)
        .limit(limit)
        .lean(), // lean() দিলে plain JS object পাওয়া যায়, faster
      Product.countDocuments(query),
    ]);

    return successResponse(
      {
        products,
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
      "Products fetched successfully",
    );
  } catch (error) {
    console.error("[PRODUCTS_GET_ERROR]", error);
    return errorResponse("Failed to fetch products", 500);
  }
}

// ─── POST /api/products ────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    // Admin only
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== ROLES.ADMIN) {
      return errorResponse("Unauthorized — Admin only", 403);
    }

    const body = await req.json();

    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    await connectDB();

    const product = await Product.create(parsed.data);

    return successResponse(product, "Product created successfully", 201);
  } catch (error) {
    console.error("[PRODUCTS_POST_ERROR]", error);
    return errorResponse("Failed to create product", 500);
  }
}
