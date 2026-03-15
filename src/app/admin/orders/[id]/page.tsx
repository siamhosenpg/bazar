// src/app/(admin)/admin/orders/[id]/page.tsx

import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { isValidObjectId, formatPrice } from "@/lib/utils";
import { ORDER_STATUS } from "@/constants";
import { IOrderDocument } from "@/models/Order";
import AdminOrderStatusUpdater from "@/components/admin/AdminOrderStatusUpdater";
import Link from "next/link";

const STATUS_STYLES: Record<string, string> = {
  [ORDER_STATUS.PENDING]: "bg-yellow-50 text-yellow-700 border-yellow-200",
  [ORDER_STATUS.PROCESSING]: "bg-blue-50 text-blue-700 border-blue-200",
  [ORDER_STATUS.SHIPPED]: "bg-purple-50 text-purple-700 border-purple-200",
  [ORDER_STATUS.DELIVERED]: "bg-green-50 text-green-700 border-green-200",
  [ORDER_STATUS.CANCELLED]: "bg-red-50 text-red-700 border-red-200",
};

async function getOrder(id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  const order = await Order.findById(id).populate("user", "name email").lean();
  if (!order) return null;
  return JSON.parse(JSON.stringify(order));
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order Detail</h1>
          <p className="text-gray-500 text-sm mt-0.5 font-mono">#{order._id}</p>
        </div>
        <span
          className={`px-3 py-1.5 rounded-full text-sm font-semibold
          border capitalize ${STATUS_STYLES[order.status] || ""}`}
        >
          {order.status}
        </span>
      </div>

      <div className="space-y-5">
        {/* ── Status Updater (Client Component) ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-bold text-gray-900 mb-4">Update Status</h2>
          <AdminOrderStatusUpdater
            orderId={order._id}
            currentStatus={order.status}
          />
        </div>

        {/* ── Customer Info ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-bold text-gray-900 mb-4">Customer</h2>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full bg-blue-100 flex items-center
              justify-center text-blue-700 font-bold"
            >
              {order.user?.name?.charAt(0).toUpperCase() || "?"}
            </div>
            <div>
              <p className="font-medium text-gray-800">
                {order.user?.name || "Deleted User"}
              </p>
              <p className="text-sm text-gray-500">
                {order.user?.email || "—"}
              </p>
            </div>
          </div>
        </div>

        {/* ── Order Items ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-bold text-gray-900 mb-4">Items</h2>
          <div className="space-y-3 divide-y divide-gray-50">
            {order.items.map(
              (item: IOrderDocument["items"][number] & { _id: string }) => (
                <div
                  key={item._id}
                  className="flex items-center gap-4 pt-3 first:pt-0"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image || "/placeholder.png"}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover border
                      border-gray-100 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 line-clamp-1">
                      {item.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-bold text-gray-900">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ),
            )}
          </div>

          {/* Total */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between">
            <span className="font-bold text-gray-900">Total</span>
            <span className="font-bold text-blue-600 text-lg">
              {formatPrice(order.totalPrice)}
            </span>
          </div>
        </div>

        {/* ── Shipping Address ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-bold text-gray-900 mb-4">Shipping Address</h2>
          <div className="text-sm text-gray-600 space-y-1">
            <p className="font-semibold text-gray-800">
              {order.shippingAddress.fullName}
            </p>
            <p>{order.shippingAddress.address}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.postalCode}
            </p>
            <p>{order.shippingAddress.country}</p>
            <p className="text-gray-500">📞 {order.shippingAddress.phone}</p>
          </div>
        </div>

        {/* Back */}
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-2 text-sm text-blue-600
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
          Back to Orders
        </Link>
      </div>
    </div>
  );
}
