// src/app/products/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useAppDispatch } from "@/store/hooks";
import { addToCart } from "@/store/slices/cartSlice";
import { showToast } from "@/store/slices/uiSlice";
import { formatPrice } from "@/lib/utils";
import { IProduct } from "@/types";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const dispatch = useAppDispatch();

  const [product, setProduct] = useState<IProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  // ─── Fetch Product ────────────────────────────────────────────────────────────
  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        if (res.ok) {
          setProduct(data.data);
        } else {
          router.push("/products");
        }
      } catch {
        router.push("/products");
      } finally {
        setIsLoading(false);
      }
    }

    if (id) fetchProduct();
  }, [id, router]);

  function handleAddToCart() {
    if (!product) return;

    if (!session) {
      dispatch(
        showToast({ message: "Please login to add to cart", type: "warning" }),
      );
      router.push("/login");
      return;
    }

    dispatch(addToCart({ product, quantity }));
    dispatch(
      showToast({ message: `${product.name} added to cart!`, type: "success" }),
    );
  }

  // ─── Loading Skeleton ─────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-pulse">
          <div className="aspect-square bg-gray-200 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-6 bg-gray-200 rounded w-1/3" />
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
            <div className="h-12 bg-gray-200 rounded mt-6" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-gray-800 transition">
          Home
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-gray-800 transition">
          Products
        </Link>
        <span>/</span>
        <span className="text-gray-800 font-medium line-clamp-1">
          {product.name}
        </span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* ── Images ── */}
        <div className="space-y-3">
          {/* Main Image */}
          <div
            className="relative aspect-square rounded-2xl overflow-hidden
            bg-gray-50 border border-gray-100"
          >
            {product.images[selectedImage] ? (
              <Image
                src={product.images[selectedImage]}
                alt={product.name}
                fill
                className="object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center
                text-gray-300 text-6xl"
              >
                📦
              </div>
            )}

            {product.stock === 0 && (
              <div
                className="absolute inset-0 bg-black/40 flex items-center
                justify-center"
              >
                <span
                  className="bg-white text-gray-800 font-bold px-4 py-2
                  rounded-full"
                >
                  Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Thumbnail Strip */}
          {product.images.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative w-16 h-16 rounded-xl overflow-hidden
                    border-2 transition flex-shrink-0
                    ${
                      selectedImage === index
                        ? "border-blue-500"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Product Info ── */}
        <div className="space-y-5">
          {/* Category */}
          <span
            className="inline-block bg-blue-50 text-blue-600 text-xs
            font-semibold px-3 py-1 rounded-full"
          >
            {product.category}
          </span>

          {/* Name */}
          <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>

          {/* Price */}
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-gray-900">
              {formatPrice(product.price)}
            </span>
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                product.stock === 0
                  ? "bg-red-500"
                  : product.stock < 10
                    ? "bg-yellow-500"
                    : "bg-green-500"
              }`}
            />
            <span
              className={`text-sm font-medium ${
                product.stock === 0
                  ? "text-red-600"
                  : product.stock < 10
                    ? "text-yellow-600"
                    : "text-green-600"
              }`}
            >
              {product.stock === 0
                ? "Out of Stock"
                : product.stock < 10
                  ? `Only ${product.stock} left`
                  : "In Stock"}
            </span>
          </div>

          {/* Description */}
          <p className="text-gray-600 text-sm leading-relaxed">
            {product.description}
          </p>

          <hr className="border-gray-100" />

          {/* Quantity Selector */}
          {product.stock > 0 && (
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">
                Quantity
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 h-9 rounded-xl border border-gray-200 flex
                    items-center justify-center text-gray-600 hover:bg-gray-100
                    transition font-bold text-lg"
                >
                  −
                </button>
                <span className="w-10 text-center font-semibold text-gray-800">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity(Math.min(product.stock, quantity + 1))
                  }
                  className="w-9 h-9 rounded-xl border border-gray-200 flex
                    items-center justify-center text-gray-600 hover:bg-gray-100
                    transition font-bold text-lg"
                >
                  +
                </button>
              </div>
              <span className="text-xs text-gray-400">
                {product.stock} available
              </span>
            </div>
          )}

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200
              disabled:text-gray-400 text-white font-semibold py-3.5 rounded-xl
              transition text-sm flex items-center justify-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293
                2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2
                0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
          </button>

          {/* Back Button */}
          <button
            onClick={() => router.back()}
            className="w-full border border-gray-200 text-gray-600
              hover:bg-gray-50 font-medium py-3 rounded-xl transition text-sm"
          >
            ← Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
