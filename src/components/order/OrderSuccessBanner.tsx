// src/components/order/OrderSuccessBanner.tsx
"use client";

import { useEffect, useState } from "react";

export default function OrderSuccessBanner() {
  const [visible, setVisible] = useState(true);

  // 8 সেকেন্ড পরে auto hide
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 8000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="bg-green-50 border border-green-200 rounded-2xl p-5
      flex items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-500"
    >
      <div
        className="w-10 h-10 bg-green-100 rounded-full flex items-center
        justify-center flex-shrink-0"
      >
        <svg
          className="w-5 h-5 text-green-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
      <div className="flex-1">
        <h3 className="font-bold text-green-800 text-base">
          Order Placed Successfully! 🎉
        </h3>
        <p className="text-green-700 text-sm mt-0.5">
          Thank you for your purchase. Your order has been confirmed and will be
          processed shortly.
        </p>
      </div>
      <button
        onClick={() => setVisible(false)}
        className="text-green-400 hover:text-green-600 transition flex-shrink-0"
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
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
}
