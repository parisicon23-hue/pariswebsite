import Image from "@/components/ui/image";
import Link from "next/link";
import { getCollections, getPageMetadata } from "@/lib/api";

export const generateMetadata = () => getPageMetadata("/collections", {
  title: "Bathroom & Kitchen Collections",
  description: "Browse collections of bathroom fittings, kitchen fixtures and accessories from Paris Bathroom & Kitchen Solutions in Nigeria.",
});

export default async function CollectionsPage() {
  const collections = await getCollections();
  return (
    <section className="container-px section-pad">
      <h1 className="font-display text-4xl text-navy sm:text-5xl">Collections</h1>
      {collections.length ? <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((collection) => <Link key={collection.id} href={`/collections/${collection.slug}`} className="group block border border-navy/10 bg-white">
          {collection.image_url && <div className="relative aspect-[4/3] overflow-hidden bg-ivory"><Image src={collection.image_url} alt={collection.name} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover transition group-hover:scale-105" /></div>}
          <div className="p-6"><h2 className="font-display text-2xl text-navy">{collection.name}</h2>{collection.description && <p className="mt-2 text-sm text-navy/70">{collection.description}</p>}</div>
        </Link>)}
      </div> : <Link href="/shop" className="btn-outline mt-8">Browse all products</Link>}
    </section>
  );
}
