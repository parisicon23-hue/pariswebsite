"use client";

import Image from "@/components/ui/image";
import Link from "next/link";
import { useState } from "react";
import { Eye, MessageCircle, Plus, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Select } from "@/components/ui/input";
import { getProduct } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";
import { cn, formatNaira, normalisePhone } from "@/lib/utils";
import { useCart } from "@/store/cart";
import type { Product } from "@/lib/types";

type Props = { product: Product; whatsappNumber?: string; priority?: boolean };

export function ProductCard({ product, whatsappNumber, priority }: Props) {
  const [quickView, setQuickView] = useState(false);
  const [detail, setDetail] = useState<Product | null>(null);
  const [loadingVariants, setLoadingVariants] = useState(false);
  const [variantId, setVariantId] = useState<number | null>(null);
  const addItem = useCart((state) => state.addItem);
  const cartReady = useCart((state) => state.hydrated);

  const variants = (detail?.variants || product.variants || []).filter((variant) => variant.is_active !== false);
  const selected = variants.find((variant) => variant.id === variantId) || variants[0];
  const price = selected?.effective_price || product.price;
  const wa = normalisePhone(whatsappNumber || "");

  async function openQuickView() {
    setQuickView(true);
    if (!product.has_variants || detail || loadingVariants) return;
    setLoadingVariants(true);
    try { setDetail(await getProduct(product.slug)); }
    finally { setLoadingVariants(false); }
  }

  function add() {
    addItem({
      product_id: product.id,
      variant_id: selected?.id ?? null,
      name: product.name,
      slug: product.slug,
      sku: selected?.sku || product.sku,
      variant_name: selected?.name || "",
      image: product.thumbnail_url || product.image_url,
      price,
      stock: product.track_inventory === false || product.availability === "preorder" ? 100 : selected?.stock_quantity ?? product.stock_quantity,
      contact_for_price: product.contact_for_price,
    });
    trackEvent("add_to_cart", { product_id: product.id, value: Number(price) });
  }

  const unavailable = !product.is_available || (product.availability === "out_of_stock");

  return (
    <>
      <article className="group card-hover overflow-hidden border border-navy/5 bg-white">
        <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
          <Link href={`/product/${product.slug}`} className="absolute inset-0">
            {product.image_url ? (
              <Image src={product.thumbnail_url || product.image_url} alt={product.name} fill priority={priority} sizes="(max-width: 640px) 50vw, (max-width: 1200px) 33vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            ) : (
              <span className="flex h-full items-center justify-center font-display text-lg text-navy/30">Paris</span>
            )}
          </Link>
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {product.discount_percentage > 0 && <Badge variant="gold">-{product.discount_percentage}%</Badge>}
            {product.new_arrival && <Badge variant="default">New</Badge>}
          </div>
          <div className="absolute inset-x-3 bottom-3 flex gap-2 opacity-0 transition-all duration-300 group-hover:opacity-100 focus-within:opacity-100 max-sm:opacity-100">
            <Button size="sm" variant="default" className="flex-1" onClick={product.has_variants ? openQuickView : add} disabled={!cartReady || unavailable || product.contact_for_price}>
              <ShoppingBag className="h-3.5 w-3.5" />{product.contact_for_price ? "Contact for Price" : unavailable ? "Out of Stock" : "Add to Cart"}
            </Button>
            <Button size="sm" variant="outline" aria-label={`Quick view ${product.name}`} onClick={openQuickView}><Eye className="h-4 w-4" /></Button>
          </div>
        </div>
        <div className="p-4">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-gold-dark">{product.category_name || "Paris Collection"}</p>
          <h3><Link href={`/product/${product.slug}`} className="line-clamp-2 min-h-[44px] font-display text-[17px] leading-snug text-navy transition hover:text-gold-dark">{product.name}</Link></h3>
          <div className="mt-2 flex items-end justify-between gap-2">
            <div>
              <p className="text-base font-semibold text-navy">{product.contact_for_price ? "Contact for Price" : formatNaira(price)}</p>
              {!product.contact_for_price && product.compare_at_price && Number(product.compare_at_price) > Number(price) && (
                <p className="text-xs text-navy/40 line-through">{formatNaira(product.compare_at_price)}</p>
              )}
            </div>
            <span className={cn("text-[11px] font-medium", unavailable ? "text-red-700" : "text-green-700")}>
              {product.contact_for_price ? "Price on request" : unavailable ? "Unavailable" : "In stock"}
            </span>
          </div>
        </div>
      </article>

      <Dialog open={quickView} onOpenChange={setQuickView}>
        <DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto p-0">
          <div className="grid md:grid-cols-2">
            <div className="relative min-h-[200px] bg-ivory md:min-h-[320px]">
              {product.image_url && <Image src={product.image_url} alt={product.name} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />}
            </div>
            <div className="flex flex-col p-7">
              <p className="eyebrow">Quick view</p>
              <DialogTitle className="mt-2 text-2xl text-navy">{product.name}</DialogTitle>
              <DialogDescription className="mt-2 line-clamp-3 text-sm text-navy/60">{product.short_description || product.description}</DialogDescription>
              <p className="mt-4 text-xl font-semibold text-gold-dark">{product.contact_for_price ? "Contact for Price" : formatNaira(price)}</p>
              {variants.length > 0 && (
                <div className="mt-5">
                  <label htmlFor={`variant-${product.id}`} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy/70">Finish / Variant</label>
                  <Select id={`variant-${product.id}`} value={String(selected?.id ?? "")} onChange={(e) => setVariantId(Number(e.target.value))}>
                    {variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.name} — {formatNaira(variant.effective_price)}</option>)}
                  </Select>
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                {loadingVariants && <p role="status" className="text-sm text-navy/70">Loading variants…</p>}
                <Button className="flex-1" onClick={() => { add(); setQuickView(false); }} disabled={!cartReady || unavailable || product.contact_for_price || (product.has_variants && (!selected || (selected.stock_quantity === 0 && product.track_inventory !== false && product.availability !== "preorder")))}>
                  <ShoppingBag className="h-4 w-4" />Add to Cart
                </Button>
                {product.contact_for_price && wa && <Button variant="gold" asChild><a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello, please send the price for ${product.name} (${product.sku}).`)}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" />Enquire</a></Button>}
                <Button variant="outline" asChild><Link href={`/product/${product.slug}`} onClick={() => setQuickView(false)}>View Details</Link></Button>
              </div>
              <p className="mt-4 text-xs text-navy/50">Availability, delivery and final pricing are confirmed by our sales team.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
