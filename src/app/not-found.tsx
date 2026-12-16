import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-px flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <SearchX className="h-14 w-14 text-gold" />
      <p className="eyebrow mt-6">404</p>
      <h1 className="mt-3 font-display text-4xl text-navy">We couldn&apos;t find that page</h1>
      <p className="mt-3 max-w-md text-navy/55">The product or page may have moved. Try browsing the shop or searching for what you need.</p>
      <div className="mt-8 flex gap-3"><Link href="/shop" className="btn-primary">Browse the shop</Link><Link href="/" className="btn-outline">Go home</Link></div>
    </div>
  );
}
