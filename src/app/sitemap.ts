import type { MetadataRoute } from "next";
import { getCategories, getCollections, getProducts, getSiteSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, categories, collections, firstPage] = await Promise.all([getSiteSettings(), getCategories(), getCollections(), getProducts({ page_size: 48 })]);
  const products = [...firstPage.results];
  for (let page = 2; page <= firstPage.total_pages; page += 1) {
    products.push(...(await getProducts({ page_size: 48, page })).results);
  }
  const base = (settings.site_url || "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...categories.map((category) => ({ url: `${base}/shop?category=${category.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${base}/collections`, changeFrequency: "weekly" },
    ...collections.map((collection) => ({ url: `${base}/collections/${collection.slug}`, changeFrequency: "weekly" as const })),
    ...products.map((product) => ({ url: `${base}/product/${product.slug}`, lastModified: new Date(product.created_at || now), changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
