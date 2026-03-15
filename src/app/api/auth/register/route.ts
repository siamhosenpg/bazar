// src/app/api/auth/register/route.ts

import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { successResponse, errorResponse } from "@/lib/utils";

// Zod দিয়ে input validation schema
const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate input
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.errors[0].message, 400);
    }

    const { name, email, password } = parsed.data;

    await connectDB();

    // Email already exists কিনা চেক
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return errorResponse("User with this email already exists", 409);
    }

    // Password hash করো (salt rounds = 12)
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    return successResponse(
      {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
      "Account created successfully",
      201,
    );
  } catch (error) {
    console.error("[REGISTER_ERROR]", error);
    return errorResponse("Internal server error", 500);
  }
}
