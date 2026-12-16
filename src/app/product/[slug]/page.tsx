import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPageMetadata, getProduct, getProducts, getSiteSettings } from "@/lib/api";
import { ProductDetail } from "@/components/product/product-detail";
import { ProductCard } from "@/components/product/product-card";

import { StructuredData } from "@/components/site/structured-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found" };
  const settings = await getSiteSettings();
  const image = product.image_url || settings.hero_image_url;
  return getPageMetadata(`/product/${product.slug}`, {
    title: product.seo_title || product.name,
    description: product.seo_description || product.short_description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: { title: product.name, description: product.short_description, images: image ? [{ url: image, alt: product.name }] : [], type: "website" },
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProduct(slug), getSiteSettings()]);
  if (!product) notFound();
  const relatedData = await getProducts({ category: product.category_slug || "", page_size: 5 });
  const related = relatedData.results.filter((item) => item.id !== product.id).slice(0, 4);
  const siteUrl = settings.site_url || "http://localhost:3000";

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    image: (product.images?.map((image) => image.url) || (product.image_url ? [product.image_url] : [])).map((url) => new URL(url, siteUrl).href),
    description: product.short_description || product.description,
    brand: { "@type": "Brand", name: product.brand_name || "Paris" },
    offers: product.contact_for_price
      ? { "@type": "Offer", priceSpecification: { "@type": "PriceSpecification", description: "Contact for Price" }, availability: product.is_available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" }
      : {
          "@type": "Offer",
          price: product.price,
          priceCurrency: "NGN",
          availability: product.is_available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          url: `${siteUrl}/product/${product.slug}`,
        },
  };

  return (
    <>
      <div className="container-px py-10 lg:py-14">
        <ProductDetail product={product} whatsappNumber={settings.whatsapp_number} siteUrl={siteUrl} />
      </div>
      {related.length > 0 && (
        <section className="section-pad bg-ivory/60">
          <div className="container-px">
            <div className="mb-10 flex items-end justify-between gap-4">
              <div><p className="eyebrow">You may also like</p><h2 className="mt-2 font-display text-3xl text-navy">Related products</h2></div>
              <Link href="/shop" className="text-sm font-semibold text-navy hover:text-gold-dark">View all →</Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {related.map((item) => <ProductCard key={item.id} product={item} whatsappNumber={settings.whatsapp_number} />)}
            </div>
          </div>
        </section>
      )}
      <StructuredData data={schema} />
      <StructuredData data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: new URL("/", siteUrl).href },
          { "@type": "ListItem", position: 2, name: "Shop", item: new URL("/shop", siteUrl).href },
          { "@type": "ListItem", position: 3, name: product.name, item: new URL(`/product/${product.slug}`, siteUrl).href },
        ],
      }} />
    </>
  );
}
