// src/app/(admin)/admin/products/edit/[id]/page.tsx

import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { isValidObjectId } from "@/lib/utils";
import ProductForm from "@/components/product/ProductForm";
import { IProduct } from "@/types";

interface PageProps {
  params: { id: string };
}

async function getProduct(id: string): Promise<IProduct | null> {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  const product = await Product.findById(id).lean();
  if (!product) return null;
  return JSON.parse(JSON.stringify(product));
}

export default async function EditProductPage({ params }: PageProps) {
  const product = await getProduct(params.id);

  if (!product) notFound();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
        <p className="text-gray-500 text-sm mt-0.5 line-clamp-1">
          Editing:{" "}
          <span className="font-medium text-gray-700">{product.name}</span>
        </p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
        <ProductForm
          mode="edit"
          productId={product._id}
          initialData={product}
        />
      </div>
    </div>
  );
}
