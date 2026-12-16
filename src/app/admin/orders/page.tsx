"use client";

import { useEffect, useState } from "react";
import { Download, Eye, MessageCircle, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getAdminJson } from "@/lib/api";
import { formatNaira } from "@/lib/utils";

type Item = { id: number; product_name: string; sku: string; variant_name: string; quantity: number; unit_price: string; subtotal: string };
type Enquiry = {
  id: number; reference: string; status: string; status_display: string; customer_name: string; phone: string; email: string;
  delivery_location: string; notes: string; staff_notes: string; estimated_total: string; follow_up_url: string;
  created_at: string; items: Item[]; history: { id: number; status: string; note: string; created_at: string }[];
};

const statuses = [
  "checkout_initiated", "customer_contacted", "awaiting_confirmation", "awaiting_payment",
  "payment_confirmed", "processing", "dispatched", "completed", "cancelled",
];

export default function AdminOrdersPage() {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [newStatus, setNewStatus] = useState("checkout_initiated");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  const filters = new URLSearchParams();
  if (search) filters.set("search", search);
  if (status) filters.set("status", status);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams(filters);
      params.set("page", String(page));
      const data = await getAdminJson<{ results: Enquiry[]; total_pages: number }>(`/v1/orders/enquiries/?${params}`);
      setRows(data.results);
      setTotalPages(data.total_pages);
    } catch (err) { setMessage((err as Error).message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [search, status, page]); // eslint-disable-line react-hooks/exhaustive-deps

  async function updateStatus() {
    if (!selected) return;
    try {
      const updated = await getAdminJson<Enquiry>(`/v1/orders/enquiries/${selected.id}/status/`, {
        method: "POST", body: JSON.stringify({ status: newStatus, note }),
      });
      setSelected(updated);
      setNote("");
      setMessage(`${updated.reference} updated to ${updated.status_display}.`);
      await load();
    } catch (err) { setMessage((err as Error).message); }
  }

  function open(enquiry: Enquiry) { setSelected(enquiry); setNewStatus(enquiry.status); setNote(""); }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Sales</p><h1 className="mt-2 font-display text-3xl text-navy">Order enquiries</h1><p className="mt-1 text-sm text-navy/50">Review checkout enquiries and record payment and fulfilment updates.</p></div>
        <div className="flex gap-3"><Button variant="outline" onClick={load}><RefreshCw className="h-4 w-4" />Refresh</Button><a href={`/api/v1/orders/enquiries/export/?${filters}`} className="btn-outline"><Download className="h-4 w-4" />Export CSV</a></div>
      </div>
      {message && <p className="mt-5 rounded-sm bg-white p-3 text-sm text-navy/60" role="status">{message}</p>}
      <div className="mt-6 flex flex-wrap gap-3 border border-navy/10 bg-white p-4">
        <div className="relative min-w-56 flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-navy/35" /><Input className="pl-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search reference, name or phone" /></div>
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="max-w-64"><option value="">All statuses</option>{statuses.map((value) => <option key={value} value={value}>{value.replace(/_/g, " ")}</option>)}</Select>
      </div>

      <div className="mt-5 overflow-x-auto border border-navy/10 bg-white">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-navy/10 bg-ivory/40 text-xs uppercase tracking-wider text-navy/45"><tr><th className="py-3 pl-5">Reference</th><th>Customer</th><th>Items</th><th>Estimated total</th><th>Status</th><th>Date</th><th className="pr-5 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-navy/5">
            {loading ? <tr><td colSpan={7} className="py-10 text-center text-navy/45">Loading enquiries…</td></tr> : rows.length === 0 ? <tr><td colSpan={7} className="py-10 text-center text-navy/45">No enquiries found.</td></tr> : rows.map((row) => (
              <tr key={row.id} className="hover:bg-ivory/30">
                <td className="py-4 pl-5 font-semibold text-navy">{row.reference}</td>
                <td className="text-navy/70">{row.customer_name || "—"}<p className="text-xs text-navy/40">{row.phone || row.email || ""}</p></td>
                <td className="text-navy/60">{row.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                <td className="font-semibold text-navy">{formatNaira(row.estimated_total)}</td>
                <td><Badge variant={row.status === "completed" ? "success" : row.status === "cancelled" ? "danger" : "muted"}>{row.status_display}</Badge></td>
                <td className="text-xs text-navy/45">{new Date(row.created_at).toLocaleString("en-NG")}</td>
                <td className="pr-5 text-right"><Button size="sm" variant="outline" onClick={() => open(row)}><Eye className="h-3.5 w-3.5" />Review</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && <nav aria-label="Order enquiry pages" className="mt-4 flex items-center gap-3">
        <Button variant="outline" disabled={loading || page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
        <span className="text-sm">Page {page} of {totalPages}</span>
        <Button variant="outline" disabled={loading || page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
      </nav>}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-3xl">
          {selected && (
            <>
              <DialogTitle>Enquiry {selected.reference}</DialogTitle>
              <DialogDescription className="mt-1">Created {new Date(selected.created_at).toLocaleString("en-NG")} · Status: {selected.status_display}</DialogDescription>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="border border-navy/10 p-4 text-sm"><p className="eyebrow">Customer</p><p className="mt-2 font-semibold text-navy">{selected.customer_name || "Not provided"}</p><p className="text-navy/60">{selected.phone || "No phone"}</p><p className="text-navy/60">{selected.email || "No email"}</p><p className="mt-2 text-navy/60">{selected.delivery_location || "No location provided"}</p>{selected.notes && <p className="mt-2 text-navy/60">Notes: {selected.notes}</p>}</div>
                <div className="border border-navy/10 p-4 text-sm"><p className="eyebrow">Items</p><ul className="mt-2 space-y-2">{selected.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3"><span className="text-navy/70">{item.product_name}{item.variant_name && ` · ${item.variant_name}`} × {item.quantity}</span><span className="font-semibold text-navy">{formatNaira(item.subtotal)}</span></li>
                ))}</ul><p className="mt-3 border-t border-navy/10 pt-2 font-semibold text-navy">Total: {formatNaira(selected.estimated_total)}</p></div>
              </div>
              <div className="mt-5 border border-navy/10 p-4">
                <Label htmlFor="order-status">Update status</Label>
                <div className="flex flex-col gap-3 sm:flex-row"><Select id="order-status" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>{statuses.map((value) => <option key={value} value={value}>{value.replace(/_/g, " ")}</option>)}</Select><Button onClick={updateStatus}>Save status</Button></div>
                <div className="mt-3"><Label htmlFor="order-note">Staff note</Label><Textarea id="order-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Record confirmed communication or payment details" /></div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                {selected.follow_up_url && <Button asChild variant="whatsapp"><a href={selected.follow_up_url} target="_blank" rel="noopener noreferrer" onClick={() => getAdminJson(`/v1/orders/enquiries/${selected.id}/mark-whatsapp-clicked/`, { method: "POST", body: "{}" }).catch(() => undefined)}><MessageCircle className="h-4 w-4" />Follow up on WhatsApp</a></Button>}
                <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
              </div>
              {selected.history.length > 0 && <div className="mt-6"><p className="eyebrow">Status history</p><ul className="mt-3 space-y-2 text-xs text-navy/55">{selected.history.map((item) => <li key={item.id}><strong className="text-navy">{item.status.replace(/_/g, " ")}</strong> — {item.note} <span className="text-navy/35">{new Date(item.created_at).toLocaleString("en-NG")}</span></li>)}</ul></div>}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
