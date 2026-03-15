// src/app/(user)/user/orders/[id]/page.tsx

import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { isValidObjectId, formatPrice } from "@/lib/utils";
import { ROLES, ORDER_STATUS } from "@/constants";
import { IOrderDocument } from "@/models/Order";
import OrderSuccessBanner from "@/components/order/OrderSuccessBanner";

const STATUS_STYLES: Record<string, string> = {
  [ORDER_STATUS.PENDING]: "bg-yellow-50 text-yellow-700 border-yellow-200",
  [ORDER_STATUS.PROCESSING]: "bg-blue-50 text-blue-700 border-blue-200",
  [ORDER_STATUS.SHIPPED]: "bg-purple-50 text-purple-700 border-purple-200",
  [ORDER_STATUS.DELIVERED]: "bg-green-50 text-green-700 border-green-200",
  [ORDER_STATUS.CANCELLED]: "bg-red-50 text-red-700 border-red-200",
};

const STATUS_STEPS = [
  ORDER_STATUS.PENDING,
  ORDER_STATUS.PROCESSING,
  ORDER_STATUS.SHIPPED,
  ORDER_STATUS.DELIVERED,
];

async function getOrder(id: string, userId: string, isAdmin: boolean) {
  if (!isValidObjectId(id)) return null;
  await connectDB();

  const order = await Order.findById(id).populate("user", "name email").lean();

  if (!order) return null;

  const ownerId =
    typeof order.user === "object" && "_id" in order.user
      ? (order.user as { _id: { toString(): string } })._id.toString()
      : order.user?.toString();

  if (!isAdmin && ownerId !== userId) return null;

  return JSON.parse(JSON.stringify(order));
}

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>; // ← Promise
  searchParams: Promise<{ success?: string }>; // ← Promise
}) {
  // দুইটাই await করো
  const { id } = await params;
  const { success } = await searchParams;

  const session = await getServerSession(authOptions);
  if (!session) notFound();

  const isAdmin = session.user.role === ROLES.ADMIN;
  const order = await getOrder(id, session.user.id, isAdmin);

  if (!order) notFound();

  const isSuccess = success === "true";
  const currentStatusIndex = STATUS_STEPS.indexOf(order.status as never);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {isSuccess && <OrderSuccessBanner />}

      {/* Order Header */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Order Details</h1>
            <p className="text-sm text-gray-500 mt-1">
              Order ID:{" "}
              <span className="font-mono text-gray-700 font-medium">
                #{order._id}
              </span>
            </p>
            <p className="text-sm text-gray-500">
              Placed on{" "}
              {new Date(order.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <span
            className={`px-3 py-1.5 rounded-full text-sm font-semibold
            border capitalize ${STATUS_STYLES[order.status] || ""}`}
          >
            {order.status}
          </span>
        </div>

        {/* Progress Tracker */}
        {order.status !== ORDER_STATUS.CANCELLED && (
          <div className="mt-6">
            <div className="relative flex items-center justify-between">
              <div className="absolute left-0 right-0 top-4 h-0.5 bg-gray-200 -z-0" />
              <div
                className="absolute left-0 top-4 h-0.5 bg-blue-500 -z-0 transition-all"
                style={{
                  width: `${(currentStatusIndex / (STATUS_STEPS.length - 1)) * 100}%`,
                }}
              />
              {STATUS_STEPS.map((step, index) => {
                const isCompleted = index <= currentStatusIndex;
                return (
                  <div
                    key={step}
                    className="flex flex-col items-center gap-2 z-10"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center
                      justify-center text-xs font-bold border-2 transition
                      ${
                        isCompleted
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "bg-white border-gray-300 text-gray-400"
                      }`}
                    >
                      {isCompleted ? "✓" : index + 1}
                    </div>
                    <span
                      className={`text-xs font-medium capitalize
                      ${isCompleted ? "text-blue-600" : "text-gray-400"}`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Order Items */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-gray-900 mb-4">Items Ordered</h2>
        <div className="space-y-4 divide-y divide-gray-50">
          {order.items.map(
            (item: IOrderDocument["items"][number] & { _id: string }) => (
              <div key={item._id} className="flex gap-4 pt-4 first:pt-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image || "/placeholder.png"}
                  alt={item.name}
                  className="w-16 h-16 rounded-xl object-cover border border-gray-100
                    flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 line-clamp-1">
                    {item.name}
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {formatPrice(item.price)} × {item.quantity}
                  </p>
                </div>
                <p className="font-bold text-gray-900 flex-shrink-0">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ),
          )}
        </div>

        {/* Price Summary */}
        <div className="mt-6 pt-4 border-t border-gray-100 space-y-2">
          <div className="flex justify-between text-sm text-gray-500">
            <span>Subtotal</span>
            <span>{formatPrice(order.totalPrice)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-500">
            <span>Shipping</span>
            <span className="text-green-600 font-medium">FREE</span>
          </div>
          <div
            className="flex justify-between font-bold text-gray-900 text-base
            pt-2 border-t border-gray-100"
          >
            <span>Total</span>
            <span className="text-blue-600">
              {formatPrice(order.totalPrice)}
            </span>
          </div>
        </div>
      </div>

      {/* Shipping Address */}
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

      {/* Back Button */}
      <div className="flex justify-start">
        <Link
          href="/user/orders"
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
