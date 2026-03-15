// src/app/(admin)/admin/products/add/page.tsx

import ProductForm from "@/components/product/ProductForm";

export default function AddProductPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add New Product</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Fill in the details to add a new product to your store
        </p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
        <ProductForm mode="add" />
      </div>
    </div>
  );
}
