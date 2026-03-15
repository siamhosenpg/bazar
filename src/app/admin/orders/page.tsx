// src/app/(admin)/admin/orders/page.tsx

import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { formatPrice } from "@/lib/utils";
import { ORDER_STATUS } from "@/constants";
import Link from "next/link";

const STATUS_BADGE: Record<string, string> = {
  [ORDER_STATUS.PENDING]: "bg-yellow-50 text-yellow-700",
  [ORDER_STATUS.PROCESSING]: "bg-blue-50 text-blue-700",
  [ORDER_STATUS.SHIPPED]: "bg-purple-50 text-purple-700",
  [ORDER_STATUS.DELIVERED]: "bg-green-50 text-green-700",
  [ORDER_STATUS.CANCELLED]: "bg-red-50 text-red-600",
};

async function getOrders() {
  await connectDB();
  const orders = await Order.find({})
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .lean();
  return JSON.parse(JSON.stringify(orders));
}

export default async function AdminOrdersPage() {
  const orders = await getOrders();

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {orders.length} total orders
        </p>
      </div>

      {/* Table */}
      <div
        className="bg-white rounded-2xl border border-gray-100 shadow-sm
        overflow-hidden"
      >
        {orders.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <svg
              className="w-12 h-12 mx-auto mb-4 text-gray-300"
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
            <p className="font-medium">No orders yet</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Order ID
                </th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Customer
                </th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Items
                </th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Total
                </th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Status
                </th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Date
                </th>
                <th className="text-right px-6 py-4 font-semibold text-gray-600">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(
                (order: {
                  _id: string;
                  user: { name: string; email: string };
                  items: { name: string }[];
                  totalPrice: number;
                  status: string;
                  createdAt: string;
                }) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <span
                        className="font-mono text-xs text-gray-600 bg-gray-100
                      px-2 py-1 rounded-lg"
                      >
                        #{order._id.slice(-8).toUpperCase()}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-800">
                        {order.user?.name || "Deleted User"}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {order.user?.email || "—"}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {order.items.length}{" "}
                      {order.items.length === 1 ? "item" : "items"}
                    </td>

                    <td className="px-6 py-4 font-semibold text-gray-800">
                      {formatPrice(order.totalPrice)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1
                      rounded-full capitalize
                      ${STATUS_BADGE[order.status] || "bg-gray-100 text-gray-600"}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-500 text-xs">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="px-3 py-1.5 rounded-lg border border-gray-200
                        text-gray-600 hover:bg-gray-50 text-xs font-medium
                        transition"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
