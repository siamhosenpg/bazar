// src/components/cart/CartDrawer.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCartOpen } from "@/store/slices/uiSlice";
import { clearCart } from "@/store/slices/cartSlice";
import { formatPrice } from "@/lib/utils";
import CartItem from "./CartItem";

export default function CartDrawer() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isOpen = useAppSelector((state) => state.ui.isCartOpen);
  const { items, totalPrice, totalItems } = useAppSelector(
    (state) => state.cart,
  );

  // ESC key দিয়ে close করা
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") dispatch(setCartOpen(false));
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [dispatch]);

  // Drawer open থাকলে body scroll বন্ধ
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  function handleCheckout() {
    dispatch(setCartOpen(false));
    router.push("/user/checkout");
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity
          duration-300 ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => dispatch(setCartOpen(false))}
      />

      {/* Drawer Panel */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-md bg-white shadow-2xl
          flex flex-col transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Your Cart</h2>
            <p className="text-sm text-gray-500">
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </p>
          </div>
          <button
            onClick={() => dispatch(setCartOpen(false))}
            className="w-9 h-9 rounded-xl border border-gray-200 flex items-center
              justify-center text-gray-500 hover:bg-gray-100 transition"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 divide-y divide-gray-50">
          {items.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center h-full gap-3
              text-gray-400 py-16"
            >
              <svg
                className="w-16 h-16 text-gray-200"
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
              <p className="font-medium text-gray-500">Your cart is empty</p>
              <button
                onClick={() => dispatch(setCartOpen(false))}
                className="text-sm text-blue-600 hover:underline font-medium"
              >
                Continue shopping →
              </button>
            </div>
          ) : (
            items.map((item) => (
              <CartItem key={item.product._id} item={item} compact />
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 px-6 py-5 space-y-4 bg-gray-50">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 font-medium">Subtotal</span>
              <span className="text-xl font-bold text-gray-900">
                {formatPrice(totalPrice)}
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Shipping & taxes calculated at checkout
            </p>
            <button
              onClick={handleCheckout}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold
                py-3 rounded-xl transition text-sm"
            >
              Proceed to Checkout
            </button>
            <button
              onClick={() => dispatch(clearCart())}
              className="w-full text-sm text-red-500 hover:text-red-700
                font-medium transition text-center"
            >
              Clear cart
            </button>
          </div>
        )}
      </div>
    </>
  );
}
