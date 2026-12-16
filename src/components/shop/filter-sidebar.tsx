"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { Brand, Category } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = { categories: Category[]; brands: Brand[]; colours: string[]; mobileOpen?: boolean; onClose?: () => void };

export function FilterSidebar({ categories, brands, colours, mobileOpen, onClose }: Props) {
  const router = useRouter();
  const current = useSearchParams();
  const [min, setMin] = useState(current.get("min_price") || "");
  const [max, setMax] = useState(current.get("max_price") || "");
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({ category: true, brand: true, price: true, colour: true, availability: true });

  function toggle(key: string, value: string) {
    const params = new URLSearchParams(current.toString());
    const existing = (params.get(key) || "").split(",").filter(Boolean);
    const updated = existing.includes(value) ? existing.filter((item) => item !== value) : [...existing, value];
    if (updated.length) params.set(key, updated.join(","));
    else params.delete(key);
    params.delete("page");
    router.push(`/shop?${params.toString()}`);
  }

  function applyPrice() {
    const params = new URLSearchParams(current.toString());
    if (min) params.set("min_price", min);
    else params.delete("min_price");
    if (max) params.set("max_price", max);
    else params.delete("max_price");
    params.delete("page");
    router.push(`/shop?${params.toString()}`);
  }

  function clear() {
    router.push("/shop");
    onClose?.();
  }

  const section = (key: string, title: string, children: React.ReactNode) => (
    <div className="border-b border-navy/10 py-5">
      <button
        type="button"
        onClick={() => setOpenSections((state) => ({ ...state, [key]: !state[key] }))}
        className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-[0.16em] text-navy"
      >
        {title}<ChevronDown className={cn("h-4 w-4 transition-transform", openSections[key] && "rotate-180")} />
      </button>
      {openSections[key] && <div className="mt-4 space-y-2.5">{children}</div>}
    </div>
  );

  const checkbox = (key: string, value: string, label: string, count?: number) => {
    const active = (current.get(key) || "").split(",").filter(Boolean).includes(value);
    return (
      <label key={value} className="flex cursor-pointer items-center gap-2.5 text-sm text-navy/70 hover:text-navy">
        <input
          type="checkbox"
          checked={active}
          onChange={() => toggle(key, value)}
          className="h-4 w-4 rounded-sm border-navy/30 accent-gold"
        />
        <span className="flex-1">{label}</span>
        {count !== undefined && <span className="text-xs text-navy/35">{count}</span>}
      </label>
    );
  };

  return (
    <aside className={cn("w-full lg:sticky lg:top-28 lg:w-64", mobileOpen && "fixed inset-y-0 left-0 z-50 w-80 overflow-y-auto bg-white p-6 shadow-lift")}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-xl text-navy"><SlidersHorizontal className="h-4 w-4 text-gold-dark" /> Filters</h2>
        {mobileOpen && <button onClick={onClose} aria-label="Close filters"><X className="h-5 w-5" /></button>}
      </div>
      {section("category", "Category", categories.map((category) => <div key={category.id}>{checkbox("category", category.slug, category.name, category.product_count)}{category.children?.map((child) => <div key={child.id} className="ml-5 mt-2">{checkbox("category", child.slug, child.name, child.product_count)}</div>)}</div>))}
      {section("brand", "Brand", brands.map((brand) => checkbox("brand", brand.slug, brand.name)))}
      {section("price", "Price range", (
        <>
          <div className="flex items-center gap-2">
            <Input inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Min ₦" className="h-9 text-xs" />
            <span className="text-navy/30">—</span>
            <Input inputMode="decimal" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Max ₦" className="h-9 text-xs" />
          </div>
          <Button size="sm" variant="outline" className="w-full" onClick={applyPrice}>Apply price</Button>
        </>
      ))}
      {section("colour", "Colour / finish", colours.map((colour) => checkbox("colour", colour.toLowerCase(), colour)))}
      {section("availability", "Availability", (
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-navy/70">
          <input type="checkbox" checked={current.get("available") === "true"} onChange={() => toggle("available", "true")} className="h-4 w-4 accent-gold" />
          In stock only
        </label>
      ))}
      <div className="pt-5"><Button variant="ghost" size="sm" className="px-0 text-navy/50" onClick={clear}>Clear all filters</Button></div>
      {mobileOpen && <Label className="sr-only">Filters applied</Label>}
    </aside>
  );
}
