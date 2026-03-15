// src/app/api/admin/users/[id]/route.ts

import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { successResponse, errorResponse, isValidObjectId } from "@/lib/utils";
import { ROLES } from "@/constants";

const updateUserSchema = z.object({
  role: z.enum([ROLES.ADMIN, ROLES.USER]).optional(),
  isBanned: z.boolean().optional(),
});

// ─── GET /api/admin/users/[id] ─────────────────────────────────────────────────
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== ROLES.ADMIN) {
      return errorResponse("Unauthorized", 403);
    }

    if (!isValidObjectId(id)) return errorResponse("Invalid user ID", 400);

    await connectDB();

    const user = await User.findById(id).select("-password").lean();
    if (!user) return errorResponse("User not found", 404);

    return successResponse(user, "User fetched successfully");
  } catch (error) {
    console.error("[ADMIN_USER_GET_ERROR]", error);
    return errorResponse("Failed to fetch user", 500);
  }
}

// ─── PUT /api/admin/users/[id] — role change + ban/unban ──────────────────────
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== ROLES.ADMIN) {
      return errorResponse("Unauthorized", 403);
    }

    // নিজেকে নিজে ban বা role change করা যাবে না
    if (session.user.id === id) {
      return errorResponse("You cannot modify your own account", 400);
    }

    if (!isValidObjectId(id)) return errorResponse("Invalid user ID", 400);

    const body = await req.json();
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    await connectDB();

    const user = await User.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true },
    ).select("-password");

    if (!user) return errorResponse("User not found", 404);

    return successResponse(user, "User updated successfully");
  } catch (error) {
    console.error("[ADMIN_USER_PUT_ERROR]", error);
    return errorResponse("Failed to update user", 500);
  }
}
