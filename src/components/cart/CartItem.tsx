// src/components/cart/CartItem.tsx
"use client";

import Image from "next/image";
import { useAppDispatch } from "@/store/hooks";
import { removeFromCart, updateQuantity } from "@/store/slices/cartSlice";
import { formatPrice } from "@/lib/utils";
import { ICartItem } from "@/types";

interface CartItemProps {
  item: ICartItem;
  compact?: boolean; // Drawer এ compact view
}

export default function CartItem({ item, compact = false }: CartItemProps) {
  const dispatch = useAppDispatch();
  const { product, quantity } = item;

  return (
    <div className={`flex gap-3 ${compact ? "py-3" : "py-4"}`}>
      {/* Product Image */}
      <div
        className={`relative flex-shrink-0 rounded-xl overflow-hidden bg-gray-100
        border border-gray-100 ${compact ? "w-14 h-14" : "w-20 h-20"}`}
      >
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
            N/A
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p
          className={`font-medium text-gray-800 line-clamp-1
          ${compact ? "text-sm" : "text-base"}`}
        >
          {product.name}
        </p>
        <p
          className={`text-blue-600 font-semibold mt-0.5
          ${compact ? "text-sm" : "text-base"}`}
        >
          {formatPrice(product.price)}
        </p>

        {/* Quantity Controls */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() =>
                quantity === 1
                  ? dispatch(removeFromCart(product._id))
                  : dispatch(
                      updateQuantity({
                        productId: product._id,
                        quantity: quantity - 1,
                      }),
                    )
              }
              className="w-6 h-6 rounded-md border border-gray-200 flex items-center
                justify-center text-gray-600 hover:bg-gray-100 transition text-sm
                font-bold"
            >
              −
            </button>
            <span
              className={`font-semibold text-gray-800 w-6 text-center
              ${compact ? "text-sm" : "text-base"}`}
            >
              {quantity}
            </span>
            <button
              onClick={() =>
                dispatch(
                  updateQuantity({
                    productId: product._id,
                    quantity: quantity + 1,
                  }),
                )
              }
              disabled={quantity >= product.stock}
              className="w-6 h-6 rounded-md border border-gray-200 flex items-center
                justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40
                disabled:cursor-not-allowed transition text-sm font-bold"
            >
              +
            </button>
          </div>

          {/* Remove Button */}
          <button
            onClick={() => dispatch(removeFromCart(product._id))}
            className="text-xs text-red-500 hover:text-red-700 transition font-medium"
          >
            Remove
          </button>
        </div>
      </div>

      {/* Line Total (non-compact only) */}
      {!compact && (
        <div className="text-right flex-shrink-0">
          <p className="font-bold text-gray-900">
            {formatPrice(product.price * quantity)}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            {quantity} × {formatPrice(product.price)}
          </p>
        </div>
      )}
    </div>
  );
}
