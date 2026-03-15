// src/app/(admin)/admin/dashboard/page.tsx

import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import Order from "@/models/Order";
import User from "@/models/User";
import { formatPrice } from "@/lib/utils";

async function getDashboardStats() {
  await connectDB();

  const [
    totalProducts,
    totalOrders,
    totalUsers,
    revenueResult,
    lowStockProducts,
  ] = await Promise.all([
    Product.countDocuments(),
    Order.countDocuments(),
    User.countDocuments({ role: "user" }),
    // Total revenue (শুধু paid orders)
    Order.aggregate([
      { $match: { isPaid: true } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),
    // Stock < 5 এমন products
    Product.find({ stock: { $lt: 5 } })
      .select("name stock")
      .limit(5)
      .lean(),
  ]);

  const totalRevenue = revenueResult[0]?.total ?? 0;

  return {
    totalProducts,
    totalOrders,
    totalUsers,
    totalRevenue,
    lowStockProducts: JSON.parse(JSON.stringify(lowStockProducts)),
  };
}

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  const statCards = [
    {
      label: "Total Products",
      value: stats.totalProducts,
      color: "blue",
      icon: "📦",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders,
      color: "purple",
      icon: "🛒",
    },
    {
      label: "Total Users",
      value: stats.totalUsers,
      color: "green",
      icon: "👤",
    },
    {
      label: "Total Revenue",
      value: formatPrice(stats.totalRevenue),
      color: "orange",
      icon: "💰",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Welcome back! Here&apos;s your store overview.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{card.icon}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Low Stock Warning */}
      {stats.lowStockProducts.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-yellow-500">⚠️</span>
            Low Stock Alert
          </h2>
          <div className="space-y-2">
            {stats.lowStockProducts.map(
              (p: { _id: string; name: string; stock: number }) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between py-2 border-b
                  border-gray-50 last:border-0"
                >
                  <span className="text-sm text-gray-700">{p.name}</span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full
                  ${
                    p.stock === 0
                      ? "bg-red-50 text-red-600"
                      : "bg-yellow-50 text-yellow-700"
                  }`}
                  >
                    {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                  </span>
                </div>
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
