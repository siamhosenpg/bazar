// src/app/(admin)/admin/products/page.tsx

import Link from "next/link";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { formatPrice } from "@/lib/utils";
import DeleteProductButton from "@/components/product/DeleteProductButton";

// এটা Server Component — সরাসরি DB থেকে data নিচ্ছে
async function getProducts() {
  await connectDB();
  const products = await Product.find({}).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(products)); // Serializable করা
}

export default async function AdminProductsPage() {
  const products = await getProducts();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {products.length} total products
          </p>
        </div>
        <Link
          href="/admin/products/add"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700
            text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition"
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Product
        </Link>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {products.length === 0 ? (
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
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10"
              />
            </svg>
            <p className="font-medium">No products yet</p>
            <p className="text-sm mt-1">
              Add your first product to get started
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Product
                </th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Category
                </th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Price
                </th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Stock
                </th>
                <th className="text-right px-6 py-4 font-semibold text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map(
                (product: {
                  _id: string;
                  images: string[];
                  name: string;
                  category: string;
                  price: number;
                  stock: number;
                }) => (
                  <tr key={product._id} className="hover:bg-gray-50 transition">
                    {/* Product Name + Image */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {product.images[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-10 h-10 rounded-lg object-cover border border-gray-100"
                          />
                        ) : (
                          <div
                            className="w-10 h-10 rounded-lg bg-gray-100 flex items-center
                          justify-center text-gray-400 text-xs"
                          >
                            N/A
                          </div>
                        )}
                        <span className="font-medium text-gray-800 line-clamp-1">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className="inline-block bg-blue-50 text-blue-700 px-2.5
                      py-1 rounded-full text-xs font-medium"
                      >
                        {product.category}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-semibold text-gray-800">
                      {formatPrice(product.price)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium
                      px-2.5 py-1 rounded-full
                      ${
                        product.stock === 0
                          ? "bg-red-50 text-red-600"
                          : product.stock < 10
                            ? "bg-yellow-50 text-yellow-700"
                            : "bg-green-50 text-green-700"
                      }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full
                        ${
                          product.stock === 0
                            ? "bg-red-500"
                            : product.stock < 10
                              ? "bg-yellow-500"
                              : "bg-green-500"
                        }`}
                        />
                        {product.stock === 0
                          ? "Out of stock"
                          : `${product.stock} left`}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/products/edit/${product._id}`}
                          className="px-3 py-1.5 rounded-lg border border-gray-200
                          text-gray-600 hover:bg-gray-50 text-xs font-medium transition"
                        >
                          Edit
                        </Link>
                        {/* Client Component — delete করার জন্য */}
                        <DeleteProductButton productId={product._id} />
                      </div>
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
