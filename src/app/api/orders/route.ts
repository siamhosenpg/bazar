// src/app/api/orders/route.ts

import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import {
  successResponse,
  errorResponse,
  getPaginationParams,
} from "@/lib/utils";
import { ROLES } from "@/constants";

// Checkout validation schema
const shippingSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  address: z.string().min(5, "Address is required"),
  city: z.string().min(2, "City is required"),
  postalCode: z.string().min(3, "Postal code is required"),
  country: z.string().min(2, "Country is required"),
  phone: z.string().min(7, "Phone number is required"),
});

const orderItemSchema = z.object({
  product: z.string().length(24, "Invalid product ID"),
  quantity: z.number().int().min(1),
});

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, "Cart is empty"),
  shippingAddress: shippingSchema,
});

// ─── GET /api/orders ───────────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return errorResponse("Unauthorized", 401);

    await connectDB();

    const { searchParams } = new URL(req.url);
    const { page, limit, skip } = getPaginationParams(searchParams);

    // Admin সব orders দেখতে পাবে, user শুধু নিজেরটা
    const query =
      session.user.role === ROLES.ADMIN ? {} : { user: session.user.id };

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate("user", "name email") // user details join করা
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(query),
    ]);

    return successResponse(
      {
        orders,
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
      "Orders fetched successfully",
    );
  } catch (error) {
    console.error("[ORDERS_GET_ERROR]", error);
    return errorResponse("Failed to fetch orders", 500);
  }
}

// ─── POST /api/orders ──────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return errorResponse("Please login to place an order", 401);

    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    const { items, shippingAddress } = parsed.data;

    await connectDB();

    // DB থেকে actual product data নিয়ে price verify করো
    // (client থেকে আসা price কখনো trust করা যাবে না)
    const productIds = items.map((item) => item.product);
    const products = await Product.find({ _id: { $in: productIds } });

    if (products.length !== items.length) {
      return errorResponse("One or more products not found", 404);
    }

    // Order items build করো + stock check করো
    const orderItems = [];
    let totalPrice = 0;

    for (const item of items) {
      const product = products.find((p) => p._id.toString() === item.product);

      if (!product) {
        return errorResponse(`Product not found: ${item.product}`, 404);
      }

      if (product.stock < item.quantity) {
        return errorResponse(
          `Insufficient stock for "${product.name}". Available: ${product.stock}`,
          400,
        );
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0] || "",
        price: product.price, // DB price use করো
        quantity: item.quantity,
      });

      totalPrice += product.price * item.quantity;
    }

    // Order create করো
    const order = await Order.create({
      user: session.user.id,
      items: orderItems,
      shippingAddress,
      totalPrice: parseFloat(totalPrice.toFixed(2)),
    });

    // Stock কমাও (bulkWrite = efficient single DB call)
    await Product.bulkWrite(
      items.map((item) => ({
        updateOne: {
          filter: { _id: item.product },
          update: { $inc: { stock: -item.quantity } },
        },
      })),
    );

    return successResponse(order, "Order placed successfully", 201);
  } catch (error) {
    console.error("[ORDERS_POST_ERROR]", error);
    return errorResponse("Failed to place order", 500);
  }
}
