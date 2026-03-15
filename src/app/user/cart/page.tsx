// src/app/(user)/user/cart/page.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { clearCart } from "@/store/slices/cartSlice";
import CartItem from "@/components/cart/CartItem";
import CartSummary from "@/components/cart/CartSummary";

export default function CartPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { items, totalPrice, totalItems } = useAppSelector(
    (state) => state.cart,
  );

  if (items.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-[60vh] gap-4
        text-gray-400"
      >
        <svg
          className="w-20 h-20 text-gray-200"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184
            1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4
            0 2 2 0 014 0z"
          />
        </svg>
        <h2 className="text-xl font-semibold text-gray-600">
          Your cart is empty
        </h2>
        <p className="text-sm">Add some products to get started!</p>
        <Link
          href="/"
          className="mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold
            px-6 py-2.5 rounded-xl transition text-sm"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {totalItems} {totalItems === 1 ? "item" : "items"}
          </p>
        </div>
        <button
          onClick={() => dispatch(clearCart())}
          className="text-sm text-red-500 hover:text-red-700 font-medium transition"
        >
          Clear cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div
            className="bg-white rounded-2xl border border-gray-100 shadow-sm
            divide-y divide-gray-50 px-6"
          >
            {items.map((item) => (
              <CartItem key={item.product._id} item={item} />
            ))}
          </div>

          {/* Continue Shopping */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-4 text-sm text-blue-600
              hover:text-blue-800 font-medium transition"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Continue Shopping
          </Link>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <CartSummary
            items={items}
            totalPrice={totalPrice}
            onCheckout={() => router.push("/user/checkout")}
            showButton
          />
        </div>
      </div>
    </div>
  );
}
