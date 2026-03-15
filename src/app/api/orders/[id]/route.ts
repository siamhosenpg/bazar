// src/app/api/orders/[id]/route.ts

import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { successResponse, errorResponse, isValidObjectId } from "@/lib/utils";
import { ROLES, ORDER_STATUS } from "@/constants";
import { z } from "zod";

const updateStatusSchema = z.object({
  status: z.enum([
    ORDER_STATUS.PENDING,
    ORDER_STATUS.PROCESSING,
    ORDER_STATUS.SHIPPED,
    ORDER_STATUS.DELIVERED,
    ORDER_STATUS.CANCELLED,
  ]),
});

// ─── GET /api/orders/[id] ──────────────────────────────────────────────────────
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const session = await getServerSession(authOptions);
    if (!session) return errorResponse("Unauthorized", 401);

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid order ID", 400);
    }

    await connectDB();

    const order = await Order.findById(id)
      .populate("user", "name email")
      .lean();

    if (!order) return errorResponse("Order not found", 404);

    const isOwner = order.user.toString() === session.user.id;
    const isAdmin = session.user.role === ROLES.ADMIN;

    if (!isOwner && !isAdmin) {
      return errorResponse("Forbidden", 403);
    }

    return successResponse(order, "Order fetched successfully");
  } catch (error) {
    console.error("[ORDER_GET_ERROR]", error);
    return errorResponse("Failed to fetch order", 500);
  }
}

// ─── PUT /api/orders/[id] ──────────────────────────────────────────────────────
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== ROLES.ADMIN) {
      return errorResponse("Unauthorized — Admin only", 403);
    }

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid order ID", 400);
    }

    const body = await req.json();
    const parsed = updateStatusSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    await connectDB();

    const updateData: Record<string, unknown> = {
      status: parsed.data.status,
    };

    if (parsed.data.status === ORDER_STATUS.DELIVERED) {
      updateData.isDelivered = true;
      updateData.deliveredAt = new Date();
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true },
    );

    if (!order) return errorResponse("Order not found", 404);

    return successResponse(order, "Order status updated");
  } catch (error) {
    console.error("[ORDER_PUT_ERROR]", error);
    return errorResponse("Failed to update order", 500);
  }
}
