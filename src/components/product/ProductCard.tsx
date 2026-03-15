// src/components/product/ProductCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useAppDispatch } from "@/store/hooks";
import { addToCart } from "@/store/slices/cartSlice";
import { showToast } from "@/store/slices/uiSlice";
import { IProduct } from "@/types";
import { formatPrice } from "@/lib/utils";

interface ProductCardProps {
  product: IProduct;
}

// Star Rating UI
function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-3.5 h-3.5 ${
            star <= Math.round(rating) ? "text-yellow-400" : "text-gray-200"
          }`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0
            00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0
            00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1
            1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1
            1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0
            00.951-.69l1.07-3.292z"
          />
        </svg>
      ))}
      <span className="text-xs text-gray-400 ml-0.5">
        ({rating.toFixed(1)})
      </span>
    </div>
  );
}

export default function ProductCard({ product }: ProductCardProps) {
  const { data: session } = useSession();
  const dispatch = useAppDispatch();

  function handleAddToCart(e: React.MouseEvent) {
    // Link navigate হওয়া থেকে বাঁচাও
    e.preventDefault();
    e.stopPropagation();

    if (!session) {
      dispatch(
        showToast({
          message: "Please sign in to add items to cart",
          type: "info",
        }),
      );
      return;
    }

    if (product.stock === 0) {
      dispatch(
        showToast({ message: "This product is out of stock", type: "error" }),
      );
      return;
    }

    dispatch(addToCart({ product, quantity: 1 }));
    dispatch(
      showToast({ message: `${product.name} added to cart!`, type: "success" }),
    );
  }

  const isOutOfStock = product.stock === 0;

  return (
    <Link href={`/products/${product._id}`}>
      <div
        className="group bg-white rounded-2xl border border-gray-100 shadow-sm
        hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden
        cursor-pointer h-full flex flex-col"
      >
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-gray-50">
          {product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              <svg
                className="w-16 h-16"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2
                  2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0
                  00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          )}

          {/* Out of stock badge */}
          {isOutOfStock && (
            <div
              className="absolute inset-0 bg-black/40 flex items-center
              justify-center"
            >
              <span
                className="bg-white text-gray-800 text-xs font-bold px-3 py-1
                rounded-full"
              >
                Out of Stock
              </span>
            </div>
          )}

          {/* Category badge */}
          <span
            className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm
            text-gray-700 text-xs font-medium px-2.5 py-1 rounded-full border
            border-white/50"
          >
            {product.category}
          </span>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1 gap-2">
          <h3
            className="font-semibold text-gray-800 text-sm leading-snug
            line-clamp-2 group-hover:text-blue-600 transition-colors"
          >
            {product.name}
          </h3>

          {product.numReviews > 0 && <StarRating rating={product.rating} />}

          <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed flex-1">
            {product.description}
          </p>

          {/* Price + Cart */}
          <div
            className="flex items-center justify-between mt-auto pt-2
            border-t border-gray-50"
          >
            <div>
              <span className="text-lg font-bold text-gray-900">
                {formatPrice(product.price)}
              </span>
              {product.stock > 0 && product.stock < 5 && (
                <p className="text-xs text-yellow-600 font-medium">
                  Only {product.stock} left!
                </p>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700
                disabled:bg-gray-200 disabled:text-gray-400 text-white text-xs
                font-semibold px-3 py-2 rounded-xl transition disabled:cursor-not-allowed"
              aria-label="Add to cart"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
