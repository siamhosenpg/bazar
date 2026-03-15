// src/app/page.tsx

import Link from "next/link";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import ProductCard from "@/components/product/ProductCard";
import { IProduct } from "@/types";
import { PRODUCT_CATEGORIES } from "@/constants";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

async function getFeaturedProducts(): Promise<IProduct[]> {
  await connectDB();
  const products = await Product.find({ stock: { $gt: 0 } })
    .sort({ rating: -1, createdAt: -1 })
    .limit(8)
    .lean();
  return JSON.parse(JSON.stringify(products));
}

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1">
        {/* ── Hero Section ── */}
        <section
          className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800
          text-white"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
            <div className="max-w-2xl">
              <span
                className="inline-block bg-white/20 backdrop-blur-sm text-white
                text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-white/30"
              >
                🛍️ New arrivals every week
              </span>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold
                leading-tight tracking-tight mb-6"
              >
                Shop smarter,
                <br />
                <span className="text-blue-200">live better.</span>
              </h1>
              <p className="text-blue-100 text-lg leading-relaxed mb-8 max-w-lg">
                Discover thousands of products across every category. Quality
                guaranteed, delivered to your door.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 bg-white text-blue-700
                    hover:bg-blue-50 font-bold px-6 py-3 rounded-xl transition text-sm"
                >
                  Browse All Products
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20
                    border border-white/30 text-white font-semibold px-6 py-3
                    rounded-xl transition text-sm backdrop-blur-sm"
                >
                  Create Account
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Category Pills ── */}
        <section className="border-b border-gray-100 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide pb-1">
              <Link
                href="/products"
                className="flex-shrink-0 bg-blue-600 text-white text-sm font-medium
                  px-4 py-2 rounded-full transition hover:bg-blue-700"
              >
                All
              </Link>
              {PRODUCT_CATEGORIES.map((cat) => (
                <Link
                  key={cat}
                  href={`/products?category=${encodeURIComponent(cat)}`}
                  className="flex-shrink-0 bg-gray-100 hover:bg-gray-200 text-gray-700
                    text-sm font-medium px-4 py-2 rounded-full transition"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── Featured Products ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Featured Products
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                Top-rated picks from our collection
              </p>
            </div>
            <Link
              href="/products"
              className="text-sm font-semibold text-blue-600 hover:text-blue-800
                flex items-center gap-1 transition"
            >
              View all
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
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-lg font-medium">No products available yet.</p>
              <p className="text-sm mt-1">Check back soon!</p>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
              xl:grid-cols-4 gap-5"
            >
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* ── Value Props Banner ── */}
        <section className="bg-gray-50 border-y border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {[
                {
                  icon: "🚚",
                  title: "Free Shipping",
                  desc: "On all orders over $50",
                },
                {
                  icon: "🔄",
                  title: "Easy Returns",
                  desc: "30-day hassle-free returns",
                },
                {
                  icon: "🔒",
                  title: "Secure Checkout",
                  desc: "Your data is always protected",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-4">
                  <span className="text-3xl">{item.icon}</span>
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {item.title}
                    </h3>
                    <p className="text-gray-500 text-sm mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
