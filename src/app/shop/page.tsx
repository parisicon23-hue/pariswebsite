import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, PackageSearch } from "lucide-react";
import { getPageMetadata, getBrands, getCategories, getProducts, getSiteSettings } from "@/lib/api";
import { ProductCard } from "@/components/product/product-card";
import { ShopControls } from "@/components/shop/shop-controls";
import { cn } from "@/lib/utils";
import { catalogPage } from "@/lib/seo";

export const revalidate = 30;

const departments = {
  bathroom: "bathroom,bathroom-accessories,water-closets,wash-hand-basins,bathroom-vanity-cabinets,faucets-and-taps,shower-systems,bathtubs,water-heaters,mirrors-and-led-mirrors,spa-and-wellness-equipment",
  kitchen: "kitchen,kitchen-accessories,kitchen-sinks,faucets-and-taps",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const filters = ["search", "brand", "colour", "sort", "min_price", "max_price", "available", "department"];

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const params = await searchParams;
  const categorySlug = first(params.category);
  const categories = categorySlug ? await getCategories() : [];
  const category = categories.flatMap((item) => [item, ...(item.children || [])]).find(({ slug }) => slug === categorySlug);
  const filtered = Boolean((categorySlug && !category) || filters.some((key) => first(params[key])));
  const page = catalogPage(first(params.page));
  const categoryQuery = category ? new URLSearchParams({ category: category.slug }) : new URLSearchParams();
  const path = categoryQuery.size ? `/shop?${categoryQuery}` : "/shop";
  if (!filtered && page > 1) categoryQuery.set("page", String(page));
  const canonical = categoryQuery.size ? `/shop?${categoryQuery}` : "/shop";
  const title = category ? category.seo_title || `${category.name} in Nigeria` : "Shop Bathroom & Kitchen Products in Nigeria";
  return getPageMetadata(path, {
    title: !filtered && page > 1 ? `${title} – Page ${page}` : title,
    description: category?.seo_description || category?.description || "Browse bathroom fittings, sanitary ware, kitchen sinks and accessories in Nigeria. Enquire or order via WhatsApp.",
    alternates: { canonical },
    robots: filtered ? { index: false, follow: true } : undefined,
  });
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query: Record<string, string | number | boolean> = {};
  ["search", "category", "brand", "colour", "sort", "min_price", "max_price"].forEach((key) => {
    const value = first(params[key]);
    if (value) query[key] = value;
  });
  if (["true", "false"].includes(first(params.available) || "")) query.available = first(params.available) === "true";
  const department = first(params.department);
  if (!query.category && (department === "bathroom" || department === "kitchen")) query.category = departments[department];
  const page = catalogPage(first(params.page));
  query.page = page;
  query.page_size = 12;

  const [products, categories, brands, settings] = await Promise.all([getProducts(query), getCategories(), getBrands(), getSiteSettings()]);
  const colours = Array.from(new Set(products.results.flatMap((product) => product.colours || [])));
  const activeCategory = categories.find((category) => category.slug === first(params.category));
  const searchTerm = first(params.search);
  const departmentName = department === "bathroom" ? "Bathroom" : department === "kitchen" ? "Kitchen" : null;

  return (
    <>
      <div className="border-b border-navy/10 bg-ivory/60">
        <div className="container-px py-10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-navy/45">
            <Link href="/" className="hover:text-gold-dark">Home</Link><ChevronRight className="h-3 w-3" /><span className="text-navy">Shop</span>
            {activeCategory && <><ChevronRight className="h-3 w-3" /><span>{activeCategory.name}</span></>}
          </nav>
          <h1 className="mt-4 font-display text-3xl text-navy sm:text-4xl">{searchTerm ? `Results for “${searchTerm}”` : activeCategory ? activeCategory.name : departmentName || "Shop all products"}</h1>
          <p className="mt-3 max-w-2xl text-sm text-navy/55">
            {activeCategory?.description || "Explore bathroom fittings, kitchen accessories, sanitary ware and curated home improvement products."}
          </p>
        </div>
      </div>

      <div className="container-px py-10 lg:py-14">
        <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-8">
          <ShopControls categories={categories} brands={brands} colours={colours} />
          <div className="min-w-0 lg:col-start-2 lg:row-start-2">
            <div className="mb-5 flex items-center justify-between text-sm text-navy/50">
              <span><strong className="text-navy">{products.count}</strong> {products.count === 1 ? "product" : "products"} found</span>
              <span>Page {products.current_page} of {Math.max(1, products.total_pages)}</span>
            </div>

            {products.results.length === 0 ? (
              <div className="flex min-h-[320px] flex-col items-center justify-center border border-dashed border-navy/15 bg-ivory/30 p-8 text-center">
                <PackageSearch className="mb-5 h-12 w-12 text-navy/25" />
                <h2 className="font-display text-2xl text-navy">No products matched your search</h2>
                <p className="mt-2 max-w-sm text-sm text-navy/55">Try removing a filter or searching with a different keyword.</p>
                <Link href="/shop" className="btn-outline mt-6">Clear all filters</Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
                {products.results.map((product) => <ProductCard key={product.id} product={product} whatsappNumber={settings.whatsapp_number} />)}
              </div>
            )}

            {products.total_pages > 1 && (
              <nav aria-label="Pagination" className="mt-12 flex flex-wrap justify-center gap-2">
                {Array.from({ length: products.total_pages }, (_, index) => index + 1).map((number) => {
                  const next = new URLSearchParams();
                  Object.entries({ ...params, page: number }).forEach(([key, value]) => { if (value) next.set(key, String(value)); });
                  return (
                    <Link
                      key={number}
                      href={`/shop?${next.toString()}`}
                      aria-current={number === products.current_page ? "page" : undefined}
                      className={cn(
                        "flex h-10 w-10 items-center justify-center border text-sm transition",
                        number === products.current_page ? "border-navy bg-navy text-white" : "border-navy/15 text-navy hover:border-gold",
                      )}
                    >{number}</Link>
                  );
                })}
              </nav>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
