"use client";

import { useEffect, useState } from "react";
import Image from "@/components/ui/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Download, Eye, Pencil, Plus, Search, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getAdminJson } from "@/lib/api";
import { formatNaira } from "@/lib/utils";

type Row = {
  id: number; name: string; slug: string; sku: string; price: string; status: string; stock_quantity: number;
  featured: boolean; image_url?: string | null; category_name?: string;
};

export default function AdminProductsPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [importing, setImporting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await getAdminJson<{ results: Row[] }>(`/v1/catalog/products/?all=true&page_size=48${search ? `&search=${encodeURIComponent(search)}` : ""}`);
      setRows(data.results || []);
    } catch (err) { setMessage((err as Error).message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  async function action(id: number, kind: "publish" | "unpublish" | "duplicate" | "archive") {
    setMessage("");
    try {
      if (kind === "duplicate") await getAdminJson(`/v1/catalog/products/${id}/duplicate/`, { method: "POST", body: "{}" });
      else if (kind === "archive") await getAdminJson(`/v1/catalog/products/${id}/`, { method: "DELETE", body: "{}" });
      else await getAdminJson(`/v1/catalog/products/${id}/`, { method: "PATCH", body: JSON.stringify({ status: kind === "publish" ? "published" : "draft" }) });
      await load();
      setMessage(`Product ${kind === "duplicate" ? "duplicated" : kind === "archive" ? "archived" : kind === "publish" ? "published" : "moved to draft"}.`);
    } catch (err) { setMessage((err as Error).message); }
  }

  async function importCsv(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setMessage("Importing products…");
    try {
      const data = new FormData();
      data.append("file", file);
      const result = await getAdminJson<{ created: number; failed: number }>("/v1/catalog/products/import/", { method: "POST", body: data });
      setMessage(`Imported ${result.created} products, ${result.failed} rows failed. Imported products are saved as drafts.`);
      await load();
    } catch (err) { setMessage((err as Error).message); }
    finally { setImporting(false); event.target.value = ""; }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Catalogue</p><h1 className="mt-2 font-display text-3xl text-navy">Products</h1><p className="mt-1 text-sm text-navy/50">{rows.length} products in your catalogue.</p></div>
        <div className="flex flex-wrap gap-3">
          <label className="btn-outline cursor-pointer"><Upload className="h-4 w-4" />{importing ? "Importing…" : "Import CSV"}<input type="file" accept=".csv,text/csv" className="sr-only" onChange={importCsv} /></label>
          <a href="/api/v1/catalog/products/export/" className="btn-outline"><Download className="h-4 w-4" />Export CSV</a>
          <Link href="/admin/products/new" className="btn-primary"><Plus className="h-4 w-4" />Add Product</Link>
        </div>
      </div>

      {message && <p className="mt-5 rounded-sm border border-navy/10 bg-white p-3 text-sm text-navy/70" role="status">{message}</p>}

      <div className="mt-6 border border-navy/10 bg-white">
        <div className="flex items-center gap-3 border-b border-navy/10 p-4">
          <div className="relative flex-1 max-w-sm"><Search className="absolute left-3 top-3 h-4 w-4 text-navy/35" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or SKU" className="pl-9" /></div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-navy/10 bg-ivory/40 text-xs uppercase tracking-wider text-navy/45">
              <tr><th className="py-3 pl-4">Product</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th><th className="pr-4 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-navy/5">
              {loading ? (
                <tr><td colSpan={6} className="py-10 text-center text-navy/45">Loading products…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-navy/45">No products found.</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id} className="hover:bg-ivory/30">
                  <td className="py-3 pl-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden bg-mist">{row.image_url && <Image src={row.image_url} alt={row.name} fill sizes="48px" className="object-cover" />}</div>
                      <div><Link href={`/admin/products/${row.id}`} className="font-semibold text-navy hover:text-gold-dark">{row.name}</Link><p className="text-xs text-navy/40">{row.category_name || "Uncategorised"}{row.featured && " · Featured"}</p></div>
                    </div>
                  </td>
                  <td className="text-navy/55">{row.sku}</td>
                  <td className="font-semibold text-navy">{formatNaira(row.price)}</td>
                  <td className="text-navy/60">{row.stock_quantity}</td>
                  <td><Badge variant={row.status === "published" ? "success" : row.status === "draft" ? "muted" : "danger"}>{row.status}</Badge></td>
                  <td className="pr-4">
                    <div className="flex justify-end gap-1">
                      <Link href={`/product/${row.slug}`} target="_blank" className="p-2 text-navy/45 hover:text-navy" aria-label="View product"><Eye className="h-4 w-4" /></Link>
                      <Link href={`/admin/products/${row.id}`} className="p-2 text-navy/45 hover:text-navy" aria-label="Edit product"><Pencil className="h-4 w-4" /></Link>
                      <button onClick={() => action(row.id, "duplicate")} className="p-2 text-navy/45 hover:text-navy" aria-label="Duplicate product"><Copy className="h-4 w-4" /></button>
                      <button onClick={() => action(row.id, row.status === "published" ? "unpublish" : "publish")} className="px-2 py-2 text-xs font-semibold text-gold-dark hover:underline">{row.status === "published" ? "Unpublish" : "Publish"}</button>
                      <button onClick={() => action(row.id, "archive")} className="p-2 text-red-700/60 hover:text-red-700" aria-label="Archive product"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
