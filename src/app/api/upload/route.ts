// src/app/api/upload/route.ts

import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";
import { successResponse, errorResponse } from "@/lib/utils";
import { ROLES } from "@/constants";

export async function POST(req: NextRequest) {
  try {
    // শুধু admin upload করতে পারবে
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== ROLES.ADMIN) {
      return errorResponse("Unauthorized", 403);
    }

    const body = await req.json();
    const { image } = body; // base64 string

    if (!image) {
      return errorResponse("Image data is required", 400);
    }

    // Valid base64 image কিনা চেক
    if (!image.startsWith("data:image/")) {
      return errorResponse("Invalid image format", 400);
    }

    const result = await uploadImage(image);

    return successResponse(
      { url: result.secure_url, publicId: result.public_id },
      "Image uploaded successfully",
      201,
    );
  } catch (error) {
    console.error("[UPLOAD_ERROR]", error);
    return errorResponse("Image upload failed", 500);
  }
}
