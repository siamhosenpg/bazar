// src/app/api/products/[id]/route.ts

import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { successResponse, errorResponse, isValidObjectId } from "@/lib/utils";
import { ROLES, PRODUCT_CATEGORIES } from "@/constants";

const updateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  description: z.string().min(10).max(2000).optional(),
  price: z.number().positive().optional(),
  category: z.enum(PRODUCT_CATEGORIES).optional(),
  images: z.array(z.string().url()).optional(),
  stock: z.number().int().min(0).optional(),
});

// ─── GET ───────────────────────────────────────────────────────────────────────
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }, // ← Promise type
) {
  try {
    const { id } = await params; // ← await করো

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid product ID", 400);
    }

    await connectDB();

    const product = await Product.findById(id).lean();

    if (!product) {
      return errorResponse("Product not found", 404);
    }

    return successResponse(product, "Product fetched successfully");
  } catch (error) {
    console.error("[PRODUCT_GET_ERROR]", error);
    return errorResponse("Failed to fetch product", 500);
  }
}

// ─── PUT ───────────────────────────────────────────────────────────────────────
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }, // ← Promise type
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== ROLES.ADMIN) {
      return errorResponse("Unauthorized — Admin only", 403);
    }

    const { id } = await params; // ← await করো

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid product ID", 400);
    }

    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    await connectDB();

    const product = await Product.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true, runValidators: true },
    );

    if (!product) return errorResponse("Product not found", 404);

    return successResponse(product, "Product updated successfully");
  } catch (error) {
    console.error("[PRODUCT_PUT_ERROR]", error);
    return errorResponse("Failed to update product", 500);
  }
}

// ─── DELETE ────────────────────────────────────────────────────────────────────
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }, // ← Promise type
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== ROLES.ADMIN) {
      return errorResponse("Unauthorized — Admin only", 403);
    }

    const { id } = await params; // ← await করো

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid product ID", 400);
    }

    await connectDB();

    const product = await Product.findByIdAndDelete(id);
    if (!product) return errorResponse("Product not found", 404);

    return successResponse(null, "Product deleted successfully");
  } catch (error) {
    console.error("[PRODUCT_DELETE_ERROR]", error);
    return errorResponse("Failed to delete product", 500);
  }
}
