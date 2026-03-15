// src/components/product/ProductsContent.tsx
"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { PRODUCT_CATEGORIES } from "@/constants";
import { IProduct } from "@/types";
import { useAppDispatch } from "@/store/hooks";
import { addToCart } from "@/store/slices/cartSlice";
import { showToast } from "@/store/slices/uiSlice";
import { formatPrice } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

export default function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  const [products, setProducts] = useState<IProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [sortBy, setSortBy] = useState(
    searchParams.get("sortBy") || "createdAt",
  );
  const page = parseInt(searchParams.get("page") || "1");

  // ─── Fetch Products ───────────────────────────────────────────────────────────
  useEffect(() => {
    async function fetchProducts() {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (category) params.set("category", category);
        if (sortBy) params.set("sortBy", sortBy);
        params.set("page", page.toString());
        params.set("limit", "12");

        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();

        if (res.ok) {
          setProducts(data.data.products);
          setTotal(data.data.total);
          setTotalPages(data.data.totalPages);
        }
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProducts();
  }, [search, category, sortBy, page]);

  // ─── Update URL ───────────────────────────────────────────────────────────────
  function updateParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  }

  function handleAddToCart(product: IProduct) {
    if (product.stock === 0) return;
    dispatch(addToCart({ product, quantity: 1 }));
    dispatch(
      showToast({ message: `${product.name} added to cart!`, type: "success" }),
    );
  }

  // ─── Loading ──────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div>
        <div className="flex flex-wrap gap-3 mb-8">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-10 w-36 bg-gray-200 rounded-xl animate-pulse"
            />
          ))}
        </div>
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
          xl:grid-cols-4 gap-6"
        >
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-gray-100
              overflow-hidden animate-pulse"
            >
              <div className="aspect-square bg-gray-200" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="h-8 bg-gray-200 rounded mt-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 text-sm mt-0.5">{total} products found</p>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-wrap gap-3 mb-8">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4
            text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              updateParams({ search: e.target.value });
            }}
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200
              text-sm outline-none focus:ring-2 focus:ring-blue-500
              focus:border-transparent"
          />
        </div>

        {/* Category */}
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            updateParams({ category: e.target.value });
          }}
          className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm
            outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">All Categories</option>
          {PRODUCT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            updateParams({ sortBy: e.target.value });
          }}
          className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm
            outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="createdAt">Newest</option>
          <option value="price">Price: Low to High</option>
          <option value="-price">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* ── Product Grid ── */}
      {products.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20
          text-gray-400"
        >
          <svg
            className="w-16 h-16 text-gray-200 mb-4"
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
          <p className="font-medium text-gray-500">No products found</p>
          <button
            onClick={() => {
              setSearch("");
              setCategory("");
              router.push("/products");
            }}
            className="mt-3 text-sm text-blue-600 hover:underline font-medium"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
          xl:grid-cols-4 gap-6"
        >
          {products.map((product) => (
            <div
              key={product._id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm
                overflow-hidden hover:shadow-md hover:border-blue-100
                transition group"
            >
              {/* Image */}
              <Link href={`/products/${product._id}`}>
                <div className="relative aspect-square bg-gray-50 overflow-hidden">
                  {product.images[0] ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105
                        transition duration-300"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center
                      justify-center text-gray-300 text-4xl"
                    >
                      📦
                    </div>
                  )}
                  {product.stock === 0 && (
                    <div
                      className="absolute inset-0 bg-black/40 flex
                      items-center justify-center"
                    >
                      <span
                        className="bg-white text-gray-800 text-xs
                        font-bold px-3 py-1.5 rounded-full"
                      >
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>
              </Link>

              {/* Info */}
              <div className="p-4">
                <span
                  className="text-xs text-blue-600 font-medium
                  bg-blue-50 px-2 py-0.5 rounded-full"
                >
                  {product.category}
                </span>
                <Link href={`/products/${product._id}`}>
                  <h3
                    className="font-semibold text-gray-800 mt-2
                    line-clamp-1 hover:text-blue-600 transition text-sm"
                  >
                    {product.name}
                  </h3>
                </Link>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-lg font-bold text-gray-900">
                    {formatPrice(product.price)}
                  </span>
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700
                      disabled:bg-gray-200 disabled:text-gray-400
                      text-white text-xs font-semibold rounded-xl transition"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          <button
            onClick={() => updateParams({ page: String(page - 1) })}
            disabled={page === 1}
            className="px-4 py-2 rounded-xl border border-gray-200 text-sm
              font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40
              disabled:cursor-not-allowed transition"
          >
            ← Prev
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => updateParams({ page: String(i + 1) })}
              className={`w-9 h-9 rounded-xl text-sm font-semibold transition
                ${
                  page === i + 1
                    ? "bg-blue-600 text-white"
                    : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => updateParams({ page: String(page + 1) })}
            disabled={page === totalPages}
            className="px-4 py-2 rounded-xl border border-gray-200 text-sm
              font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40
              disabled:cursor-not-allowed transition"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
