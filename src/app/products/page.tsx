// src/app/products/page.tsx
import ProductsContent from "@/components/product/ProductsContent";
import { Suspense } from "react";

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsPageSkeleton />}>
      <ProductsContent />
    </Suspense>
  );
}

function ProductsPageSkeleton() {
  return (
    <div>
      <div className="flex flex-wrap gap-4 mb-8">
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
