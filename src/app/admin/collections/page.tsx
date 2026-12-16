"use client";

import { useEffect, useState } from "react";
import { ContentRecords, listAdminRecords } from "@/components/admin/content-records";
import type { Product } from "@/lib/types";

export default function AdminCollectionsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { listAdminRecords<Product>("/v1/catalog/products/").then(setProducts).catch((err) => setError(err.message)); }, []);
  return <>
    {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
    <ContentRecords endpoint="/v1/catalog/collections/" title="Collections" labelKey="name" fields={[
      { name: "name", label: "Collection name", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "image", label: "Collection image", type: "file" },
      { name: "products", label: "Products", type: "multiple", options: products },
      { name: "sort_order", label: "Display order", type: "number", initial: "0" },
      { name: "seo_title", label: "Meta title" },
      { name: "seo_description", label: "Meta description", type: "textarea" },
      { name: "featured", label: "Featured on storefront", type: "checkbox" },
      { name: "is_active", label: "Visible", type: "checkbox", initial: true },
    ]} />
  </>;
}
