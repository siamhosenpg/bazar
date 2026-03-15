// src/lib/cloudinary.ts

import { v2 as cloudinary } from "cloudinary";

// Cloudinary config (একবারই configure হবে)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  format: string;
}

/**
 * Base64 image কে Cloudinary তে upload করে URL return করে
 */
export async function uploadImage(
  base64Image: string,
  folder = "ecommerce/products",
): Promise<CloudinaryUploadResult> {
  const result = await cloudinary.uploader.upload(base64Image, {
    folder,
    transformation: [
      { width: 800, height: 800, crop: "limit" }, // max 800x800
      { quality: "auto" },
      { fetch_format: "auto" },
    ],
  });

  return {
    public_id: result.public_id,
    secure_url: result.secure_url,
    width: result.width,
    height: result.height,
    format: result.format,
  };
}

/**
 * Cloudinary থেকে image delete করে
 */
export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

export default cloudinary;
