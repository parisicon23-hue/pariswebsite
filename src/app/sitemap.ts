import type { MetadataRoute } from "next";
import { getCategories, getCollections, getProducts, getSiteSettings } from "@/lib/api";
import { storefrontOrigin } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, categories, collections, firstPage] = await Promise.all([getSiteSettings(), getCategories(), getCollections(), getProducts({ page_size: 48 })]);
  if (settings.is_demo) return [];
  const products = [...firstPage.results];
  for (let page = 2; page <= firstPage.total_pages; page += 1) {
    products.push(...(await getProducts({ page_size: 48, page })).results);
  }
  const productCategories = new Set(products.map(({ category_slug }) => category_slug));
  const categoryPaths = categories.flatMap((category) => {
    const children = (category.children || []).filter(({ slug }) => productCategories.has(slug));
    const visible = children.length || productCategories.has(category.slug) ? [category, ...children] : [];
    return visible.map(({ slug }) => `/shop?category=${encodeURIComponent(slug)}`);
  });
  const paths = ["/", "/shop", "/about", "/contact", "/collections", ...categoryPaths,
    ...collections.map(({ slug }) => `/collections/${slug}`),
    ...products.map(({ slug }) => `/product/${slug}`),
  ];
  return [...new Set(paths)].map((path) => ({ url: new URL(path, storefrontOrigin).href }));
}
