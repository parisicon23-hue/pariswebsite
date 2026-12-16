"use client";

import Image from "@/components/ui/image";
import { trackEvent } from "@/lib/analytics";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Logo } from "./logo";
import { cn, formatNaira } from "@/lib/utils";
import { selectCartCount, useCart } from "@/store/cart";
import type { Product, SiteSettings } from "@/lib/types";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/shop?department=bathroom", label: "Bathroom" },
  { href: "/shop?department=kitchen", label: "Kitchen" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

export function Header({ settings }: { settings: SiteSettings }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const count = useCart(selectCartCount);
  const openCart = useCart((state) => state.openCart);
  const hydrated = useCart((state) => state.hydrated);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/v1/catalog/products/?search=${encodeURIComponent(query)}&page_size=6`);
        const data = await response.json();
        setResults(data.results || []);
        trackEvent("product_searched", { result_count: data.count || 0 });
      } catch {
        setResults([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <>
      <header className={cn("sticky top-0 z-40 w-full border-b transition-all duration-300", scrolled ? "glass-nav border-navy/10 shadow-card" : "bg-white border-transparent")}>
        <div className="container-px flex h-[72px] items-center justify-between gap-6 lg:h-[84px]">
          <Logo logoUrl={settings.logo_url} />

          <nav className="hidden items-center gap-7 xl:flex" aria-label="Primary navigation">
            {links.map((link) => (
              <Link key={link.label} href={link.href} className="group relative text-[13px] font-medium text-navy/80 transition hover:text-navy">
                {link.label}
                <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-gold transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-sm text-navy transition hover:bg-navy/5"
              aria-label="Search products"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={openCart}
              disabled={!hydrated}
              className="relative flex h-10 w-10 items-center justify-center rounded-sm text-navy transition hover:bg-navy/5"
              aria-label={`Shopping cart, ${count} ${count === 1 ? "item" : "items"}`}
            >
              <ShoppingBag className="h-5 w-5" />
              {hydrated && count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-navy">
                  {count}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-sm text-navy transition hover:bg-navy/5 xl:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent side="right" className="p-0">
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-navy/10 px-6 py-5">
              <Logo logoUrl={settings.logo_url} compact />
              <DialogTitle className="sr-only">Navigation menu</DialogTitle>
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-full p-2 hover:bg-navy/5">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-6 py-6" aria-label="Mobile navigation">
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-navy/5 py-4 font-display text-xl text-navy transition hover:text-gold-dark"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="border-t border-navy/10 px-6 py-6 text-sm text-navy/60">
              <p className="font-semibold text-navy">{settings.tagline}</p>
              <p className="mt-2">{settings.phone}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="top-[12%] max-w-2xl -translate-y-0 p-0">
          <div className="flex items-center gap-3 border-b border-navy/10 px-6 py-5">
            <Search className="h-5 w-5 text-gold-dark" />
            <DialogTitle className="sr-only">Search products</DialogTitle>
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search vanities, faucets, sinks…" autoFocus className="border-0 px-0 focus-visible:ring-0" />
          </div>
          <div className="max-h-[50vh] overflow-y-auto p-3">
            {query.length < 2 ? (
              <p className="px-3 py-8 text-center text-sm text-navy/50">Type at least two characters to search our catalogue.</p>
            ) : results.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-navy/50">No products found for “{query}”.</p>
            ) : (
              results.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center gap-4 rounded-sm p-3 transition hover:bg-ivory"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-mist">
                    {product.image_url && <Image src={product.image_url} alt={product.name} fill sizes="56px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy">{product.name}</p>
                    <p className="text-xs text-navy/50">{product.category_name}</p>
                  </div>
                  <span className="text-sm font-semibold text-gold-dark">{formatNaira(product.price)}</span>
                </Link>
              ))
            )}
          </div>
          {query.length >= 2 && (
            <Link href={`/shop?search=${encodeURIComponent(query)}`} onClick={() => setSearchOpen(false)} className="block border-t border-navy/10 px-6 py-4 text-center text-sm font-semibold text-navy hover:text-gold-dark">
              View all results →
            </Link>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
