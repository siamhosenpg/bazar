// src/app/(user)/user/orders/page.tsx

import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { formatPrice } from "@/lib/utils";
import { ORDER_STATUS } from "@/constants";

const STATUS_BADGE: Record<string, string> = {
  [ORDER_STATUS.PENDING]: "bg-yellow-50 text-yellow-700",
  [ORDER_STATUS.PROCESSING]: "bg-blue-50 text-blue-700",
  [ORDER_STATUS.SHIPPED]: "bg-purple-50 text-purple-700",
  [ORDER_STATUS.DELIVERED]: "bg-green-50 text-green-700",
  [ORDER_STATUS.CANCELLED]: "bg-red-50 text-red-600",
};

async function getUserOrders(userId: string) {
  await connectDB();
  const orders = await Order.find({ user: userId })
    .sort({ createdAt: -1 })
    .lean();
  return JSON.parse(JSON.stringify(orders));
}

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  const orders = await getUserOrders(session!.user.id);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {orders.length} {orders.length === 1 ? "order" : "orders"} total
        </p>
      </div>

      {orders.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center min-h-[50vh]
          gap-4 text-gray-400"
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
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0
              00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
          <p className="text-lg font-medium text-gray-600">No orders yet</p>
          <Link
            href="/"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold
              px-6 py-2.5 rounded-xl transition text-sm"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(
            (order: {
              _id: string;
              items: { name: string; image: string; quantity: number }[];
              totalPrice: number;
              status: string;
              createdAt: string;
            }) => (
              <Link
                key={order._id}
                href={`/user/orders/${order._id}`}
                className="block bg-white rounded-2xl border border-gray-100 shadow-sm
                p-5 hover:border-blue-200 hover:shadow-md transition group"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  {/* Order Info */}
                  <div>
                    <p className="text-sm font-mono text-gray-500">
                      #{order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>

                  {/* Status + Price */}
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full
                    capitalize ${STATUS_BADGE[order.status] || ""}`}
                    >
                      {order.status}
                    </span>
                    <span className="font-bold text-gray-900">
                      {formatPrice(order.totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Item Previews */}
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex -space-x-2">
                    {order.items.slice(0, 4).map((item, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        src={item.image || "/placeholder.png"}
                        alt={item.name}
                        className="w-9 h-9 rounded-lg object-cover border-2
                        border-white shadow-sm"
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500 ml-1">
                    {order.items.length}{" "}
                    {order.items.length === 1 ? "item" : "items"}
                  </span>
                  <span
                    className="ml-auto text-xs text-blue-600 font-medium
                  group-hover:underline"
                  >
                    View details →
                  </span>
                </div>
              </Link>
            ),
          )}
        </div>
      )}
    </div>
  );
}
