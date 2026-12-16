import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div>
      <Link href="/admin/products" className="mb-5 inline-flex items-center gap-2 text-sm text-navy/55 hover:text-gold-dark"><ChevronLeft className="h-4 w-4" />Back to products</Link>
      <h1 className="font-display text-3xl text-navy">Edit product</h1>
      <p className="mb-8 mt-1 text-sm text-navy/50">Update product information, pricing, images and variants.</p>
      <ProductForm id={Number(id)} />
    </div>
  );
}
