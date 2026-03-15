// src/components/product/ProductCardSkeleton.tsx

export default function ProductCardSkeleton() {
  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden
      animate-pulse"
    >
      {/* Image skeleton */}
      <div className="aspect-square bg-gray-100" />

      <div className="p-4 space-y-3">
        {/* Title */}
        <div className="h-4 bg-gray-100 rounded-full w-3/4" />
        <div className="h-4 bg-gray-100 rounded-full w-1/2" />

        {/* Description */}
        <div className="space-y-2 pt-1">
          <div className="h-3 bg-gray-100 rounded-full w-full" />
          <div className="h-3 bg-gray-100 rounded-full w-5/6" />
        </div>

        {/* Price + Button */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-50">
          <div className="h-6 bg-gray-100 rounded-full w-20" />
          <div className="h-8 bg-gray-100 rounded-xl w-16" />
        </div>
      </div>
    </div>
  );
}
