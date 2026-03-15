// src/components/product/ProductForm.tsx
"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { IProduct } from "@/types";
import { PRODUCT_CATEGORIES } from "@/constants";

interface ProductFormProps {
  initialData?: Partial<IProduct>; // Edit mode এ থাকবে
  mode: "add" | "edit";
  productId?: string;
}

interface FormData {
  name: string;
  description: string;
  price: string;
  category: string;
  stock: string;
  images: string[]; // Cloudinary URLs
}

interface FormErrors {
  name?: string;
  description?: string;
  price?: string;
  category?: string;
  stock?: string;
  images?: string;
  general?: string;
}

export default function ProductForm({
  initialData,
  mode,
  productId,
}: ProductFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormData>({
    name: initialData?.name || "",
    description: initialData?.description || "",
    price: initialData?.price?.toString() || "",
    category: initialData?.category || "",
    stock: initialData?.stock?.toString() || "",
    images: initialData?.images || [],
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // ─── Validation ──────────────────────────────────────────────────────────────
  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!form.name || form.name.length < 2)
      newErrors.name = "Name must be at least 2 characters";
    if (!form.description || form.description.length < 10)
      newErrors.description = "Description must be at least 10 characters";
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0)
      newErrors.price = "Valid positive price is required";
    if (!form.category) newErrors.category = "Category is required";
    if (
      form.stock === "" ||
      isNaN(Number(form.stock)) ||
      Number(form.stock) < 0
    )
      newErrors.stock = "Stock must be 0 or more";
    if (form.images.length === 0)
      newErrors.images = "At least one product image is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // ─── Image Upload ─────────────────────────────────────────────────────────────
  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Max 4 images
    if (form.images.length + files.length > 4) {
      setErrors((prev) => ({ ...prev, images: "Maximum 4 images allowed" }));
      return;
    }

    setIsUploading(true);
    const uploadedUrls: string[] = [];

    for (const file of Array.from(files)) {
      // File কে base64 তে convert করো
      const base64 = await fileToBase64(file);

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64 }),
      });

      const data = await res.json();
      if (res.ok) {
        uploadedUrls.push(data.data.url);
      } else {
        setErrors((prev) => ({
          ...prev,
          images: "Upload failed for some images",
        }));
      }
    }

    setForm((prev) => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
    setIsUploading(false);

    // Input reset করো পরের upload এর জন্য
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeImage(index: number) {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  }

  function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
    });
  }

  // ─── Submit ───────────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setErrors({});

    const payload = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      category: form.category,
      stock: parseInt(form.stock),
      images: form.images,
    };

    try {
      const url =
        mode === "edit" ? `/api/products/${productId}` : "/api/products";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors({ general: data.message || "Something went wrong" });
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } catch {
      setErrors({ general: "Network error. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.general && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
          <p className="text-red-600 text-sm">{errors.general}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Left Column ── */}
        <div className="space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Wireless Noise Cancelling Headphones"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition
                focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${errors.name ? "border-red-400 bg-red-50" : "border-gray-200"}`}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name}</p>
            )}
          </div>

          {/* Price + Stock (side by side) */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="0.00"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition
                  focus:ring-2 focus:ring-blue-500 focus:border-transparent
                  ${errors.price ? "border-red-400 bg-red-50" : "border-gray-200"}`}
              />
              {errors.price && (
                <p className="text-red-500 text-xs mt-1">{errors.price}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Stock <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="0"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition
                  focus:ring-2 focus:ring-blue-500 focus:border-transparent
                  ${errors.stock ? "border-red-400 bg-red-50" : "border-gray-200"}`}
              />
              {errors.stock && (
                <p className="text-red-500 text-xs mt-1">{errors.stock}</p>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition
                focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white
                ${errors.category ? "border-red-400 bg-red-50" : "border-gray-200"}`}
            >
              <option value="">Select a category</option>
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="text-red-500 text-xs mt-1">{errors.category}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={5}
              placeholder="Describe the product in detail..."
              className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition
                resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${errors.description ? "border-red-400 bg-red-50" : "border-gray-200"}`}
            />
            <div className="flex justify-between mt-1">
              {errors.description ? (
                <p className="text-red-500 text-xs">{errors.description}</p>
              ) : (
                <span />
              )}
              <p className="text-xs text-gray-400">
                {form.description.length}/2000
              </p>
            </div>
          </div>
        </div>

        {/* ── Right Column — Images ── */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Product Images <span className="text-red-500">*</span>
            <span className="text-gray-400 font-normal ml-1">(max 4)</span>
          </label>

          {/* Upload Zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer
              transition hover:border-blue-400 hover:bg-blue-50
              ${errors.images ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />
            {isUploading ? (
              <div className="flex flex-col items-center gap-2">
                <svg
                  className="animate-spin h-8 w-8 text-blue-500"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
                <p className="text-sm text-blue-600 font-medium">
                  Uploading...
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <svg
                  className="h-10 w-10 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0
                    012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0
                    00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="text-sm text-gray-600 font-medium">
                  Click to upload images
                </p>
                <p className="text-xs text-gray-400">
                  PNG, JPG, WEBP up to 5MB
                </p>
              </div>
            )}
          </div>

          {errors.images && (
            <p className="text-red-500 text-xs mt-1">{errors.images}</p>
          )}

          {/* Image Preview Grid */}
          {form.images.length > 0 && (
            <div className="grid grid-cols-2 gap-3 mt-4">
              {form.images.map((url, index) => (
                <div
                  key={index}
                  className="relative group rounded-xl overflow-hidden
                  border border-gray-200 aspect-square"
                >
                  <Image
                    src={url}
                    alt={`Product image ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-red-500 hover:bg-red-600
                      text-white rounded-full w-6 h-6 flex items-center justify-center
                      opacity-0 group-hover:opacity-100 transition text-xs font-bold"
                  >
                    ✕
                  </button>
                  {index === 0 && (
                    <span
                      className="absolute bottom-2 left-2 bg-blue-600 text-white
                      text-xs px-2 py-0.5 rounded-full font-medium"
                    >
                      Main
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Action Buttons ── */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium
            text-gray-700 hover:bg-gray-50 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700
            disabled:bg-blue-400 text-white text-sm font-semibold transition
            disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <svg
                className="animate-spin h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8H4z"
                />
              </svg>
              {mode === "edit" ? "Saving..." : "Creating..."}
            </>
          ) : mode === "edit" ? (
            "Save Changes"
          ) : (
            "Create Product"
          )}
        </button>
      </div>
    </form>
  );
}
