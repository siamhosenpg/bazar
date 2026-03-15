// src/app/api/admin/users/route.ts

import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import {
  successResponse,
  errorResponse,
  getPaginationParams,
} from "@/lib/utils";
import { ROLES } from "@/constants";

// ─── GET /api/admin/users ──────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== ROLES.ADMIN) {
      return errorResponse("Unauthorized", 403);
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const { page, limit, skip } = getPaginationParams(searchParams);
    const search = searchParams.get("search") || "";

    const query = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      User.find(query)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    return successResponse(
      { users, total, page, totalPages: Math.ceil(total / limit), limit },
      "Users fetched successfully",
    );
  } catch (error) {
    console.error("[ADMIN_USERS_GET_ERROR]", error);
    return errorResponse("Failed to fetch users", 500);
  }
}
