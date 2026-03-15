// src/app/(user)/user/checkout/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { clearCart } from "@/store/slices/cartSlice";
import { showToast } from "@/store/slices/uiSlice";
import CartSummary from "@/components/cart/CartSummary";
import { IShippingAddress } from "@/types";

type ShippingErrors = Partial<Record<keyof IShippingAddress, string>>;

const initialAddress: IShippingAddress = {
  fullName: "",
  address: "",
  city: "",
  postalCode: "",
  country: "",
  phone: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data: session } = useSession();
  const { items, totalPrice } = useAppSelector((state) => state.cart);

  const [shippingAddress, setShippingAddress] =
    useState<IShippingAddress>(initialAddress);
  const [errors, setErrors] = useState<ShippingErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cart empty হলে redirect করো
  if (items.length === 0) {
    router.replace("/user/cart");
    return null;
  }

  // ─── Validation ──────────────────────────────────────────────────────────────
  function validate(): boolean {
    const newErrors: ShippingErrors = {};
    if (!shippingAddress.fullName || shippingAddress.fullName.length < 2)
      newErrors.fullName = "Full name is required";
    if (!shippingAddress.address || shippingAddress.address.length < 5)
      newErrors.address = "Address is required";
    if (!shippingAddress.city) newErrors.city = "City is required";
    if (!shippingAddress.postalCode)
      newErrors.postalCode = "Postal code is required";
    if (!shippingAddress.country) newErrors.country = "Country is required";
    if (!shippingAddress.phone || shippingAddress.phone.length < 7)
      newErrors.phone = "Valid phone number is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // ─── Place Order ─────────────────────────────────────────────────────────────
  async function handlePlaceOrder() {
    if (!session) {
      router.push("/login?callbackUrl=/user/checkout");
      return;
    }

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            product: item.product._id,
            quantity: item.quantity,
          })),
          shippingAddress,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        dispatch(showToast({ message: data.message, type: "error" }));
        return;
      }

      // Order সফল হলে cart clear করো + success page এ পাঠাও
      dispatch(clearCart());
      router.push(`/user/orders/${data.data._id}?success=true`);
    } catch {
      dispatch(
        showToast({
          message: "Something went wrong. Try again.",
          type: "error",
        }),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // ─── Form Fields Config ───────────────────────────────────────────────────────
  const fields: {
    key: keyof IShippingAddress;
    label: string;
    placeholder: string;
    colSpan?: boolean;
  }[] = [
    {
      key: "fullName",
      label: "Full Name",
      placeholder: "John Doe",
      colSpan: true,
    },
    {
      key: "address",
      label: "Street Address",
      placeholder: "123 Main St",
      colSpan: true,
    },
    { key: "city", label: "City", placeholder: "New York" },
    { key: "postalCode", label: "Postal Code", placeholder: "10001" },
    { key: "country", label: "Country", placeholder: "United States" },
    { key: "phone", label: "Phone Number", placeholder: "+1 555 000 0000" },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Fill in your shipping details to complete the order
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Shipping Form ── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-bold text-gray-900 mb-5 flex items-center gap-2">
              <span
                className="w-7 h-7 bg-blue-100 text-blue-600 rounded-full
                flex items-center justify-center text-sm font-bold"
              >
                1
              </span>
              Shipping Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fields.map(({ key, label, placeholder, colSpan }) => (
                <div key={key} className={colSpan ? "sm:col-span-2" : ""}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {label} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={shippingAddress[key]}
                    onChange={(e) =>
                      setShippingAddress({
                        ...shippingAddress,
                        [key]: e.target.value,
                      })
                    }
                    placeholder={placeholder}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none
                      transition focus:ring-2 focus:ring-blue-500 focus:border-transparent
                      ${
                        errors[key]
                          ? "border-red-400 bg-red-50"
                          : "border-gray-200"
                      }`}
                  />
                  {errors[key] && (
                    <p className="text-red-500 text-xs mt-1">{errors[key]}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Payment Notice Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span
                className="w-7 h-7 bg-blue-100 text-blue-600 rounded-full
                flex items-center justify-center text-sm font-bold"
              >
                2
              </span>
              Payment
            </h2>
            <div
              className="flex items-center gap-3 p-4 bg-green-50 border
              border-green-100 rounded-xl"
            >
              <svg
                className="w-5 h-5 text-green-600 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955
                  11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29
                  9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
              <div>
                <p className="text-sm font-semibold text-green-800">
                  Cash on Delivery
                </p>
                <p className="text-xs text-green-600 mt-0.5">
                  Pay when your order arrives at your door
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Order Summary ── */}
        <div className="lg:col-span-1">
          <CartSummary
            items={items}
            totalPrice={totalPrice}
            onCheckout={handlePlaceOrder}
            isSubmitting={isSubmitting}
            showButton
          />

          {/* Security Badge */}
          <div
            className="mt-4 flex items-center justify-center gap-2 text-xs
            text-gray-400"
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
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0
                00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            Secure & encrypted checkout
          </div>
        </div>
      </div>
    </div>
  );
}
