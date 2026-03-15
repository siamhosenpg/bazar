// src/components/admin/AdminOrderStatusUpdater.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ORDER_STATUS } from "@/constants";

interface Props {
  orderId: string;
  currentStatus: string;
}

const STATUS_OPTIONS = [
  { value: ORDER_STATUS.PENDING, label: "Pending", color: "text-yellow-700" },
  {
    value: ORDER_STATUS.PROCESSING,
    label: "Processing",
    color: "text-blue-700",
  },
  { value: ORDER_STATUS.SHIPPED, label: "Shipped", color: "text-purple-700" },
  {
    value: ORDER_STATUS.DELIVERED,
    label: "Delivered",
    color: "text-green-700",
  },
  { value: ORDER_STATUS.CANCELLED, label: "Cancelled", color: "text-red-600" },
];

export default function AdminOrderStatusUpdater({
  orderId,
  currentStatus,
}: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  async function handleUpdate() {
    if (selected === currentStatus) return;

    setIsUpdating(true);
    setMessage(null);

    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: selected }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ text: "Status updated successfully!", type: "success" });
        router.refresh();
      } else {
        setMessage({ text: data.message || "Update failed", type: "error" });
      }
    } catch {
      setMessage({ text: "Something went wrong", type: "error" });
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Status Radio Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {STATUS_OPTIONS.map((option) => (
          <label
            key={option.value}
            className={`flex items-center gap-2.5 p-3 rounded-xl border-2
              cursor-pointer transition
              ${
                selected === option.value
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300 bg-white"
              }`}
          >
            <input
              type="radio"
              name="status"
              value={option.value}
              checked={selected === option.value}
              onChange={() => setSelected(option.value)}
              className="hidden"
            />
            <div
              className={`w-3.5 h-3.5 rounded-full border-2 flex-shrink-0
              flex items-center justify-center
              ${
                selected === option.value
                  ? "border-blue-500 bg-blue-500"
                  : "border-gray-300"
              }`}
            >
              {selected === option.value && (
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              )}
            </div>
            <span className={`text-sm font-medium capitalize ${option.color}`}>
              {option.label}
            </span>
          </label>
        ))}
      </div>

      {/* Success/Error Message */}
      {message && (
        <div
          className={`p-3 rounded-xl text-sm font-medium
          ${
            message.type === "success"
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Update Button */}
      <button
        onClick={handleUpdate}
        disabled={isUpdating || selected === currentStatus}
        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200
          disabled:text-gray-400 text-white text-sm font-semibold rounded-xl
          transition disabled:cursor-not-allowed flex items-center gap-2"
      >
        {isUpdating ? (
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
            Updating...
          </>
        ) : (
          "Update Status"
        )}
      </button>
    </div>
  );
}
