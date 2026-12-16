"use client";

import Image from "@/components/ui/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Loader2, Minus, Plus, ShoppingBag, Trash2, MessageCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui/input";
import { apiUrl, createCheckout } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";
import { cn, formatNaira } from "@/lib/utils";
import { selectCartCount, selectCartTotal, useCart } from "@/store/cart";

type Result = Awaited<ReturnType<typeof createCheckout>>;

function recordWhatsAppClick(result: Result) {
  trackEvent("whatsapp_clicked", { placement: "checkout" });
  void fetch(apiUrl("/v1/orders/checkout/click/"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    body: JSON.stringify({ token: result.click_token }),
    keepalive: true,
  }).catch(() => undefined);
}

export function CartDrawer({ whatsappNumber }: { whatsappNumber: string }) {
  const { items, isOpen, closeCart, hydrated, removeItem, updateQuantity, clearCart } = useCart();
  const count = useCart(selectCartCount);
  const total = useCart(selectCartTotal);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  const fingerprint = useMemo(
    () => JSON.stringify([items.map((item) => [item.id, item.quantity, item.price]), name, phone, location, notes]),
    [items, name, phone, location, notes],
  );

  useEffect(() => {
    if (!useCart.getState().hydrated) useCart.getState().setHydrated();
  }, []);

  useEffect(() => {
    setResult(null);
    setError("");
  }, [fingerprint]);

  async function checkout() {
    if (!items.length) return;
    setLoading(true);
    setError("");
    try {
      let reference = Array.from(crypto.getRandomValues(new Uint8Array(24)), (byte) => byte.toString(16).padStart(2, "0")).join("");
      try {
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(fingerprint));
        const key = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
        const previous = JSON.parse(sessionStorage.getItem("paris-pbk-ref") || "null");
        if (previous?.key === key) reference = previous.reference;
        else sessionStorage.setItem("paris-pbk-ref", JSON.stringify({ key, reference }));
      } catch {
        // Checkout can proceed when session storage is unavailable.
      }
      trackEvent("checkout_initiated", { value: total, items: count });
      const response = await createCheckout({
        client_reference: reference,
        customer_name: name,
        phone,
        delivery_location: location,
        notes,
        items: items.map((item) => ({
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
          unit_price: item.price,
        })),
      });
      setResult(response);
      if (response.whatsapp_url) {
        window.open(response.whatsapp_url, "_blank", "noopener,noreferrer");
        recordWhatsAppClick(response);
      }
    } catch (err) {
      const failure = err as Error & { data?: { price_mismatch?: { product: string; expected: string; received: string } } };
      if (failure.data?.price_mismatch) {
        const mismatch = failure.data.price_mismatch;
        setError(`The price of ${mismatch.product} has changed to ₦${Number(mismatch.expected).toLocaleString("en-NG")}. Please review your cart and try again.`);
      } else {
        setError(failure.message || "We could not create your order enquiry. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function copyMessage() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Copy failed. Please select the message text manually.");
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <DialogContent side="right" className="p-0">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-navy/10 px-6 py-5">
            <div>
              <DialogTitle className="font-display text-2xl text-navy">Your Shopping Cart</DialogTitle>
              <DialogDescription className="mt-1 text-xs">{hydrated ? `${count} ${count === 1 ? "item" : "items"} selected` : "Loading your cart…"}</DialogDescription>
            </div>
            <ShoppingBag className="h-6 w-6 text-gold-dark" />
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {!hydrated ? (
              <div className="space-y-4">{[1, 2].map((i) => <div key={i} className="skeleton h-24 w-full" />)}</div>
            ) : items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <ShoppingBag className="mb-5 h-12 w-12 text-navy/20" />
                <p className="font-display text-xl text-navy">Your cart is empty</p>
                <p className="mt-2 max-w-xs text-sm text-navy/55">Explore our collections and add products you love.</p>
                <Button className="mt-6" onClick={closeCart} asChild><Link href="/shop">Continue Shopping</Link></Button>
              </div>
            ) : (
              <ul className="space-y-5">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-4 border-b border-navy/5 pb-5">
                    <Link href={`/product/${item.slug}`} onClick={closeCart} className="relative h-20 w-20 shrink-0 overflow-hidden bg-mist">
                      {item.image && <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link href={`/product/${item.slug}`} onClick={closeCart} className="line-clamp-2 text-sm font-semibold text-navy hover:text-gold-dark">{item.name}</Link>
                      {item.variant_name && <p className="mt-0.5 text-xs text-navy/50">{item.variant_name}</p>}
                      <p className="mt-1 text-sm font-semibold text-gold-dark">{formatNaira(item.price)}</p>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex items-center border border-navy/15">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="p-1.5 text-navy hover:bg-navy/5"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          ><Minus className="h-3.5 w-3.5" /></button>
                          <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            className="p-1.5 text-navy hover:bg-navy/5"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          ><Plus className="h-3.5 w-3.5" /></button>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name} from cart`}
                          onClick={() => { removeItem(item.id); trackEvent("remove_from_cart", { product_id: item.product_id }); }}
                          className="text-navy/40 transition hover:text-red-700"
                        ><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-navy">{formatNaira(Number(item.price) * item.quantity)}</p>
                  </li>
                ))}
              </ul>
            )}

            {items.length > 0 && (
              <div className="mt-8 space-y-4">
                <p className="eyebrow">Optional details</p>
                <div><Label htmlFor="cart-name">Your name</Label><Input id="cart-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" /></div>
                <div><Label htmlFor="cart-phone">WhatsApp phone (for follow-up)</Label><Input id="cart-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234 800 000 0000" /></div>
                <div><Label htmlFor="cart-location">Delivery location</Label><Input id="cart-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Area, city, state" /></div>
                <div><Label htmlFor="cart-notes">Additional notes</Label><Textarea id="cart-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tell us anything we should know" /></div>
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="border-t border-navy/10 bg-ivory/40 px-6 py-5">
              <div className="mb-1 flex items-center justify-between text-sm text-navy/60">
                <span>Estimated subtotal</span><span className="font-semibold text-navy">{formatNaira(total)}</span>
              </div>
              <p className="mb-4 text-[11px] leading-relaxed text-navy/50">Delivery fees, availability and final pricing are confirmed by our sales team. No online payment is required.</p>
              {error && (
                <p className="mb-3 flex gap-2 rounded-sm bg-red-50 p-3 text-xs text-red-800"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>
              )}
              <Button variant="whatsapp" className="w-full" onClick={checkout} disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
                {loading ? "Preparing order…" : "Order via WhatsApp"}
              </Button>
              <div className="mt-3 flex items-center justify-between gap-3">
                <Button variant="ghost" size="sm" onClick={closeCart}>Continue Shopping</Button>
                <Button variant="ghost" size="sm" onClick={clearCart} className="text-navy/50">Clear cart</Button>
              </div>
              {whatsappNumber && <p className="mt-2 text-center text-[11px] text-navy/40">Orders are sent to our WhatsApp Business line.</p>}
            </div>
          )}
        </div>
      </DialogContent>

      <Dialog open={Boolean(result)} onOpenChange={(open) => !open && setResult(null)}>
        <DialogContent className="max-w-lg">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100"><Check className="h-5 w-5 text-green-700" /></span>
            <div>
              <DialogTitle>Order enquiry created</DialogTitle>
              <DialogDescription className="mt-1">Reference: <strong className="text-navy">{result?.reference}</strong></DialogDescription>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-navy/65">
            Send the prepared message to our sales team to continue. You can reopen WhatsApp or copy the message below. Your cart is still available.
          </p>
          <div className="mt-4 max-h-56 overflow-y-auto rounded-sm bg-ivory p-4">
            <pre className="whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-navy/80">{result?.message}</pre>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button variant="outline" onClick={copyMessage} className={cn(copied && "border-green-600 text-green-700")}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? "Copied" : "Copy Order Message"}
            </Button>
            {result?.whatsapp_url && <Button asChild variant="whatsapp"><a href={result.whatsapp_url} onClick={() => recordWhatsAppClick(result)} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" />Open WhatsApp Again</a></Button>}
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
