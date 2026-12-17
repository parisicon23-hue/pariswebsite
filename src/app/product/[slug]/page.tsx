import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPageMetadata, getProduct, getProducts, getSiteSettings } from "@/lib/api";
import { ProductDetail } from "@/components/product/product-detail";
import { ProductCard } from "@/components/product/product-card";
import { storefrontOrigin } from "@/lib/seo";
import { truncate } from "@/lib/utils";

import { StructuredData } from "@/components/site/structured-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const description = product.seo_description || product.short_description || product.description;
  return getPageMetadata(`/product/${product.slug}`, {
    title: product.seo_title || product.name,
    description: description ? truncate(description, 155) : undefined,
    openGraph: product.image_url ? { images: [{ url: product.image_url, alt: product.name }] } : undefined,
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProduct(slug), getSiteSettings()]);
  if (!product) notFound();
  const relatedData = await getProducts({ category: product.category_slug || "", page_size: 5 });
  const related = relatedData.results.filter((item) => item.id !== product.id).slice(0, 4);
  const siteUrl = storefrontOrigin;
  const productUrl = `${siteUrl}/product/${product.slug}`;
  const images = product.images?.length ? product.images.map(({ url }) => url) : product.image_url ? [product.image_url] : [];
  const variant = product.variants?.find((item) => item.is_active !== false);
  const price = variant?.effective_price || product.price;
  const soldOut = !product.is_available || (product.track_inventory !== false && product.availability !== "preorder" && (variant?.stock_quantity ?? product.stock_quantity) === 0);
  const availability = soldOut ? "OutOfStock" : product.availability === "preorder" ? "PreOrder" : "InStock";

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    url: productUrl,
    image: images.length ? images.map((url) => new URL(url, siteUrl).href) : undefined,
    description: product.short_description || product.description || undefined,
    brand: product.brand_name ? { "@type": "Brand", name: product.brand_name } : undefined,
    offers: !product.contact_for_price && Number(price) > 0
      ? {
          "@type": "Offer",
          price,
          priceCurrency: "NGN",
          availability: `https://schema.org/${availability}`,
          url: productUrl,
        }
      : undefined,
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
