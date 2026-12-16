"use client";

import Image from "@/components/ui/image";
import { useEffect, useMemo, useState } from "react";
import { Check, ChevronRight, Copy, MessageCircle, Minus, Plus, Share2, ShoppingBag, ZoomIn } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { trackEvent } from "@/lib/analytics";
import { cn, formatNaira, normalisePhone, whatsappLink } from "@/lib/utils";
import { useCart } from "@/store/cart";
import type { Product } from "@/lib/types";

export function ProductDetail({ product, whatsappNumber, siteUrl }: { product: Product; whatsappNumber: string; siteUrl: string }) {
  const [activeImage, setActiveImage] = useState(product.image_url || product.images?.[0]?.url);
  const [variantId, setVariantId] = useState<number | null>(product.variants?.find((variant) => variant.is_active !== false)?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<"description" | "specifications" | "delivery">("description");
  const addItem = useCart((state) => state.addItem);
  const cartReady = useCart((state) => state.hydrated);

  const variants = (product.variants || []).filter((variant) => variant.is_active !== false);
  const selected = variants.find((variant) => variant.id === variantId);
  const stock = product.track_inventory === false || product.availability === "preorder" ? 100 : Math.min(100, selected?.stock_quantity ?? product.stock_quantity);
  const price = selected?.effective_price || product.price;
  const images = product.images?.length ? product.images : product.image_url ? [{ id: 0, url: product.image_url, alt_text: product.name, sort_order: 0, is_primary: true }] : [];
  const productLink = `${siteUrl || (typeof window !== "undefined" ? window.location.origin : "")}/product/${product.slug}`;

  useEffect(() => {
    trackEvent("product_viewed", { product_id: product.id, value: Number(product.price) });
  }, [product.id, product.price]);

  const message = useMemo(
    () =>
      [
        "Hello Paris Bathroom & Kitchen Solutions,",
        "",
        `I would like to order: ${product.name}`,
        `SKU: ${selected?.sku || product.sku}`,
        ...(selected ? [`Variant: ${selected.name}`] : []),
        `Quantity: ${quantity}`,
        ...(product.contact_for_price ? ["Price: Please quote"] : [`Unit Price: ${formatNaira(price)}`, `Subtotal: ${formatNaira(Number(price) * quantity)}`]),
        `Product link: ${productLink}`,
        "",
        "Please confirm availability, delivery charges and payment details.",
        "Thank you.",
      ].join("\n"),
    [product, selected, quantity, price, productLink],
  );

  function addToCart() {
    addItem({
      product_id: product.id,
      variant_id: selected?.id ?? null,
      name: product.name,
      slug: product.slug,
      sku: selected?.sku || product.sku,
      variant_name: selected?.name || "",
      image: product.thumbnail_url || product.image_url,
      price,
      stock,
      contact_for_price: product.contact_for_price,
      quantity,
    });
    trackEvent("add_to_cart", { product_id: product.id, quantity, value: Number(price) * quantity });
  }

  async function share() {
    const data = { title: product.name, text: product.short_description, url: productLink };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(productLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch { /* user cancelled share */ }
  }

  const unavailable = !product.is_available || product.availability === "out_of_stock" || stock === 0;

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div>
          <div className="group relative aspect-[4/5] overflow-hidden bg-ivory">
            {activeImage && <Image src={activeImage} alt={product.name} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />}
            <button
              type="button"
              onClick={() => setZoom(true)}
              className="absolute bottom-4 right-4 flex items-center gap-2 bg-white/90 px-3 py-2 text-xs font-semibold text-navy opacity-0 transition group-hover:opacity-100 max-sm:opacity-100"
            ><ZoomIn className="h-4 w-4" /> Zoom</button>
            {product.discount_percentage > 0 && <div className="absolute left-4 top-4"><Badge variant="gold">Save {product.discount_percentage}%</Badge></div>}
          </div>
          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3">
              {images.map((image) => (
                <button key={image.id} type="button" onClick={() => setActiveImage(image.url)} aria-label={`View ${image.alt_text}`} className={cn("relative aspect-square overflow-hidden border-2 bg-ivory transition", activeImage === image.url ? "border-gold" : "border-transparent hover:border-navy/20")}>
                  <Image src={image.thumbnail || image.url} alt={image.alt_text} fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
          {product.video_file_url ? (
            <video controls preload="metadata" src={product.video_file_url} className="mt-6 aspect-video w-full bg-navy" />
          ) : product.video_url && (
            <div className="mt-6 aspect-video bg-navy/5">
              <iframe loading="lazy" sandbox="allow-scripts allow-same-origin allow-presentation" src={product.video_url} title={`${product.name} video`} className="h-full w-full" allowFullScreen />
            </div>
          )}
        </div>

        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-navy/45">
            <a href="/" className="hover:text-gold-dark">Home</a><ChevronRight className="h-3 w-3" /><a href="/shop" className="hover:text-gold-dark">Shop</a>
            {product.category_slug && <><ChevronRight className="h-3 w-3" /><a href={`/shop?category=${product.category_slug}`} className="hover:text-gold-dark">{product.category_name}</a></>}
          </nav>

          <p className="eyebrow mt-6">{product.brand_name || "Paris Collection"}</p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-navy sm:text-4xl">{product.name}</h1>
          <p className="mt-3 text-xs uppercase tracking-wider text-navy/45">SKU: {product.sku}</p>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-3xl text-navy">{product.contact_for_price ? "Contact for Price" : formatNaira(price)}</span>
            {!product.contact_for_price && product.compare_at_price && Number(product.compare_at_price) > Number(price) && <span className="text-lg text-navy/35 line-through">{formatNaira(product.compare_at_price)}</span>}
          </div>
          <p className="mt-2 text-xs text-navy/50">Prices are indicative. Availability, delivery and final pricing are confirmed by our sales team.</p>

          <div className="mt-5 flex items-center gap-3">
            <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold", unavailable ? "text-red-700" : "text-green-700")}>
              <span className={cn("h-2 w-2 rounded-full", unavailable ? "bg-red-600" : "bg-green-600")} />
              {product.contact_for_price ? "Contact for Price" : unavailable ? "Out of stock" : "Available"}
            </span>
            {product.featured && <Badge variant="outline">Featured</Badge>}
            {product.new_arrival && <Badge variant="muted">New arrival</Badge>}
          </div>

          <p className="mt-6 max-w-xl leading-relaxed text-navy/65">{product.short_description || product.description}</p>

          {variants.length > 0 && (
            <div className="mt-7">
              <label htmlFor="detail-variant" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-navy/70">Colour / finish</label>
              <Select id="detail-variant" value={String(variantId ?? "")} onChange={(e) => { setVariantId(Number(e.target.value)); setQuantity(1); }} className="max-w-sm">
                {variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.name}{product.contact_for_price ? "" : ` · ${formatNaira(variant.effective_price)}`}</option>)}
              </Select>
            </div>
          )}

          {product.colours.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-navy/50">Options:</span>
              {product.colours.map((colour) => <span key={colour} className="border border-navy/15 px-3 py-1.5 text-xs text-navy/70">{colour}</span>)}
            </div>
          )}

          <div className="mt-8 flex items-center gap-4">
            <div className="flex h-11 items-center border border-navy/15">
              <button aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="p-3 text-navy hover:bg-navy/5"><Minus className="h-4 w-4" /></button>
              <Input aria-label="Quantity" value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(stock, Math.floor(Number(e.target.value)) || 1)))} className="h-10 w-14 border-0 text-center" />
              <button aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.max(1, Math.min(stock, q + 1)))} className="p-3 text-navy hover:bg-navy/5"><Plus className="h-4 w-4" /></button>
            </div>
            <Button className="flex-1" onClick={addToCart} disabled={!cartReady || unavailable || product.contact_for_price}>
              <ShoppingBag className="h-4 w-4" /> Add to Cart
            </Button>
            <Button variant="outline" aria-label="Share product" onClick={share}><Share2 className="h-4 w-4" /></Button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {whatsappNumber && <Button variant="whatsapp" asChild>
              <a href={whatsappLink(whatsappNumber, message)} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("whatsapp_clicked", { product_id: product.id, placement: "product" })}>
                <MessageCircle className="h-4 w-4" /> {product.contact_for_price ? "Ask for Price on WhatsApp" : "Order on WhatsApp"}
              </a>
            </Button>}
            <Button variant="ghost" onClick={async () => { await navigator.clipboard.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? "Message copied" : "Copy order message"}
            </Button>
          </div>
          {product.contact_for_price && <p className="mt-3 text-sm text-gold-dark">Please use the WhatsApp button to request the current price for this product.</p>}

          <div className="mt-10 border-t border-navy/10">
            <div className="flex gap-6 border-b border-navy/10">
              {(["description", "specifications", "delivery"] as const).map((key) => (
                <button key={key} type="button" onClick={() => setTab(key)} className={cn("-mb-px border-b-2 py-4 text-xs font-semibold uppercase tracking-wider transition", tab === key ? "border-gold text-navy" : "border-transparent text-navy/45 hover:text-navy")}>{key}</button>
              ))}
            </div>
            <div className="py-6 text-sm leading-relaxed text-navy/65">
              {tab === "description" && <p>{product.description || product.short_description || "No additional description available."}</p>}
              {tab === "specifications" && (
                <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {[
                    ["Brand", product.brand_name], ["Material", product.material], ["Dimensions", product.dimensions],
                    ["Finish", product.finish || product.colours.join(", ")], ...(product.specifications || []).map((spec) => [spec.key, spec.value]),
                  ].filter(([, value]) => value).map(([key, value]) => (
                    <div key={String(key)} className="flex justify-between gap-4 border-b border-navy/5 pb-2"><dt className="text-navy/45">{key}</dt><dd className="text-right font-medium text-navy">{value}</dd></div>
                  ))}
                </dl>
              )}
              {tab === "delivery" && (
                <div className="space-y-3">
                  <p>Delivery fees and timelines are confirmed by our sales team after you share your location.</p>
                  <p>You can complete your enquiry through WhatsApp. No online payment or account registration is required.</p>
                  <p>For bulk orders, include quantities and your project timeline for a tailored quote.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={zoom} onOpenChange={setZoom}>
        <DialogContent className="max-w-4xl bg-white p-3">
          <DialogTitle className="sr-only">{product.name} — enlarged image</DialogTitle>
          <div className="relative aspect-[4/3] w-full">{activeImage && <Image src={activeImage} alt={product.name} fill sizes="90vw" className="object-contain" />}</div>
        </DialogContent>
      </Dialog>
    </>
  );
}
