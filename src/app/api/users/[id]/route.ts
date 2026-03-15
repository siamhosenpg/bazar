// src/app/api/users/[id]/route.ts

import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { successResponse, errorResponse, isValidObjectId } from "@/lib/utils";
import { ROLES } from "@/constants";

const updateProfileSchema = z
  .object({
    name: z.string().min(2).max(50).optional(),
    avatar: z.string().optional(),
    currentPassword: z.string().min(6).optional(),
    newPassword: z.string().min(6).optional(),
  })
  .refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) return false;
      return true;
    },
    { message: "Current password is required to set a new password" },
  );

// ─── GET /api/users/[id] ───────────────────────────────────────────────────────
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const session = await getServerSession(authOptions);
    if (!session) return errorResponse("Unauthorized", 401);

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid user ID", 400);
    }

    const isSelf = session.user.id === id;
    const isAdmin = session.user.role === ROLES.ADMIN;

    if (!isSelf && !isAdmin) {
      return errorResponse("Forbidden", 403);
    }

    await connectDB();

    const user = await User.findById(id).select("-password").lean();
    if (!user) return errorResponse("User not found", 404);

    return successResponse(user, "User fetched successfully");
  } catch (error) {
    console.error("[USER_GET_ERROR]", error);
    return errorResponse("Failed to fetch user", 500);
  }
}

// ─── PUT /api/users/[id] ───────────────────────────────────────────────────────
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const session = await getServerSession(authOptions);
    if (!session) return errorResponse("Unauthorized", 401);

    const isSelf = session.user.id === id;
    const isAdmin = session.user.role === ROLES.ADMIN;

    if (!isSelf && !isAdmin) {
      return errorResponse("Forbidden", 403);
    }

    if (!isValidObjectId(id)) {
      return errorResponse("Invalid user ID", 400);
    }

    const body = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    const { name, avatar, currentPassword, newPassword } = parsed.data;

    await connectDB();

    const user = await User.findById(id).select("+password");
    if (!user) return errorResponse("User not found", 404);

    if (name) user.name = name;

    // avatar empty string হলেও save করো (remove করার জন্য)
    if (avatar !== undefined) user.avatar = avatar;

    if (newPassword && currentPassword) {
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return errorResponse("Current password is incorrect", 400);
      }
      user.password = await bcrypt.hash(newPassword, 12);
    }

    await user.save();

    const updatedUser = await User.findById(id).select("-password").lean();

    return successResponse(updatedUser, "Profile updated successfully");
  } catch (error) {
    console.error("[USER_PUT_ERROR]", error);
    return errorResponse("Failed to update profile", 500);
  }
}
