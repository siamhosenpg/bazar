// src/components/cart/CartSummary.tsx

import { formatPrice } from "@/lib/utils";
import { ICartItem } from "@/types";

interface CartSummaryProps {
  items: ICartItem[];
  totalPrice: number;
  onCheckout?: () => void;
  isSubmitting?: boolean;
  showButton?: boolean;
}

export default function CartSummary({
  items,
  totalPrice,
  onCheckout,
  isSubmitting = false,
  showButton = true,
}: CartSummaryProps) {
  const shipping = totalPrice >= 50 ? 0 : 5.99; // $50+ হলে free shipping
  const tax = parseFloat((totalPrice * 0.1).toFixed(2)); // 10% tax
  const grandTotal = parseFloat((totalPrice + shipping + tax).toFixed(2));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
      <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

      {/* Items List */}
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {items.map((item) => (
          <div key={item.product._id} className="flex justify-between text-sm">
            <span className="text-gray-600 line-clamp-1 flex-1 mr-2">
              {item.product.name}
              <span className="text-gray-400 ml-1">×{item.quantity}</span>
            </span>
            <span className="text-gray-800 font-medium flex-shrink-0">
              {formatPrice(item.product.price * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      <hr className="border-gray-100" />

      {/* Price Breakdown */}
      <div className="space-y-2.5">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Subtotal</span>
          <span className="font-medium text-gray-800">
            {formatPrice(totalPrice)}
          </span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Shipping</span>
          <span
            className={`font-medium ${shipping === 0 ? "text-green-600" : "text-gray-800"}`}
          >
            {shipping === 0 ? "FREE" : formatPrice(shipping)}
          </span>
        </div>

        {shipping > 0 && (
          <p className="text-xs text-gray-400">
            Free shipping on orders over $50
          </p>
        )}

        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Tax (10%)</span>
          <span className="font-medium text-gray-800">{formatPrice(tax)}</span>
        </div>
      </div>

      <hr className="border-gray-100" />

      {/* Grand Total */}
      <div className="flex justify-between">
        <span className="font-bold text-gray-900">Total</span>
        <span className="text-xl font-bold text-blue-600">
          {formatPrice(grandTotal)}
        </span>
      </div>

      {/* Checkout Button */}
      {showButton && onCheckout && (
        <button
          onClick={onCheckout}
          disabled={isSubmitting || items.length === 0}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
            text-white font-semibold py-3 rounded-xl transition text-sm
            disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
              Placing Order...
            </>
          ) : (
            <>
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Place Order
            </>
          )}
        </button>
      )}
    </div>
  );
}
