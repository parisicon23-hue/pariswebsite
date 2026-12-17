import Link from "next/link";
import { notFound } from "next/navigation";
import { getCollection, getPageMetadata, getProducts, getSiteSettings } from "@/lib/api";
import { ProductCard } from "@/components/product/product-card";
import { catalogPage } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const collection = await getCollection(slug);
  if (!collection) notFound();
  const page = catalogPage(query.page);
  const title = collection.seo_title || collection.name;
  const path = `/collections/${collection.slug}`;
  return getPageMetadata(path, {
    title: page > 1 ? `${title} – Page ${page}` : title,
    description: collection.seo_description || collection.description,
    alternates: { canonical: page > 1 ? `${path}?page=${page}` : path },
    openGraph: collection.image_url ? { images: [{ url: collection.image_url, alt: collection.name }] } : undefined,
  });
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const [{ slug }, { page }, settings] = await Promise.all([params, searchParams, getSiteSettings()]);
  const collection = await getCollection(slug);
  if (!collection) notFound();
  const products = await getProducts({ collection: slug, page: catalogPage(page), page_size: 24 });
  return (
    <section className="container-px section-pad">
      <Link href="/collections" className="text-sm underline">All collections</Link>
      <h1 className="mt-4 font-display text-4xl text-navy">{collection.name}</h1>
      {collection.description && <p className="mt-3 max-w-2xl text-navy/70">{collection.description}</p>}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {products.results.map((product) => <ProductCard key={product.id} product={product} whatsappNumber={settings.whatsapp_number} />)}
      </div>
      {!products.results.length && <Link href="/shop" className="btn-outline mt-4">Browse all products</Link>}
      <nav aria-label="Collection pages" className="mt-8 flex gap-4">
        {products.current_page > 1 && <Link className="btn-outline" href={`?page=${products.current_page - 1}`}>Previous</Link>}
        {products.current_page < products.total_pages && <Link className="btn-outline" href={`?page=${products.current_page + 1}`}>Next</Link>}
      </nav>
    </section>
  );
}
