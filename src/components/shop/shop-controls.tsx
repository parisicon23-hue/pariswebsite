"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { Select } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Brand, Category } from "@/lib/types";
import { FilterSidebar } from "./filter-sidebar";

export function ShopControls({ categories, brands, colours }: { categories: Category[]; brands: Brand[]; colours: string[] }) {
  const router = useRouter();
  const current = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  function setSort(value: string) {
    const params = new URLSearchParams(current.toString());
    if (value) params.set("sort", value);
    else params.delete("sort");
    params.delete("page");
    router.push(`/shop?${params.toString()}`);
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4 lg:col-start-2 lg:row-start-1 lg:justify-end">
        <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setMobileOpen(true)}><SlidersHorizontal className="h-4 w-4" /> Filters</Button>
        <div className="flex items-center gap-3">
          <label htmlFor="sort" className="hidden text-xs font-semibold uppercase tracking-wider text-navy/50 sm:block">Sort by</label>
          <Select id="sort" value={current.get("sort") || "newest"} onChange={(e) => setSort(e.target.value)} className="h-10 w-48 text-xs">
            <option value="newest">Newest arrivals</option>
            <option value="featured">Featured first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="name">Name: A to Z</option>
          </Select>
        </div>
      </div>
      <div className="hidden lg:col-start-1 lg:row-start-2 lg:block"><FilterSidebar categories={categories} brands={brands} colours={colours} /></div>
      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent className="max-h-[90dvh] max-w-[min(90vw,26rem)] overflow-y-auto p-5 lg:hidden">
          <DialogTitle className="sr-only">Shop filters</DialogTitle>
          <FilterSidebar categories={categories} brands={brands} colours={colours} onClose={() => setMobileOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
