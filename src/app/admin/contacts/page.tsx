"use client";

import { useEffect, useState } from "react";
import { Check, Mail, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getAdminJson } from "@/lib/api";

type Enquiry = { id: number; name: string; email: string; phone: string; subject: string; message: string; is_read: boolean; created_at: string };

export default function AdminContactsPage() {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const data = await getAdminJson<{ results: Enquiry[] }>("/v1/orders/contact-enquiries/?page_size=100");
      setRows(data.results || []);
    } catch (err) { setMessage((err as Error).message); }
  }
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function markRead(id: number) {
    await getAdminJson(`/v1/orders/contact-enquiries/${id}/mark-read/`, { method: "POST", body: "{}" });
    setRows((state) => state.map((row) => row.id === id ? { ...row, is_read: true } : row));
    if (selected?.id === id) setSelected({ ...selected, is_read: true });
  }

  return (
    <div>
      <p className="eyebrow">Sales</p><h1 className="mt-2 font-display text-3xl text-navy">Contact enquiries</h1>
      <p className="mt-1 text-sm text-navy/50">Messages submitted through the website contact form.</p>
      {message && <p className="mt-5 rounded-sm bg-white p-3 text-sm text-navy/60">{message}</p>}
      <div className="mt-7 overflow-x-auto border border-navy/10 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-navy/10 bg-ivory/40 text-xs uppercase tracking-wider text-navy/45"><tr><th className="py-3 pl-5">From</th><th>Subject</th><th>Date</th><th>Status</th><th className="pr-5 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-navy/5">{rows.map((row) => (
            <tr key={row.id} className="hover:bg-ivory/30">
              <td className="py-4 pl-5 font-semibold text-navy">{row.name}<p className="text-xs text-navy/40">{row.email || row.phone}</p></td>
              <td className="text-navy/65">{row.subject || "General enquiry"}</td>
              <td className="text-xs text-navy/45">{new Date(row.created_at).toLocaleString("en-NG")}</td>
              <td><Badge variant={row.is_read ? "success" : "muted"}>{row.is_read ? "Read" : "New"}</Badge></td>
              <td className="pr-5 text-right"><Button size="sm" variant="outline" onClick={() => setSelected(row)}><MessageSquareText className="h-3.5 w-3.5" />View</Button></td>
            </tr>
          ))}{rows.length === 0 && <tr><td colSpan={5} className="py-10 text-center text-navy/45">No contact enquiries yet.</td></tr>}</tbody>
        </table>
      </div>
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-xl">
          {selected && <>
            <DialogTitle>{selected.subject || "Contact enquiry"}</DialogTitle>
            <DialogDescription className="mt-1">From {selected.name} · {selected.email || selected.phone || "no contact details"}</DialogDescription>
            <p className="mt-5 whitespace-pre-line border border-navy/10 bg-ivory/40 p-4 text-sm leading-relaxed text-navy/70">{selected.message}</p>
            <div className="mt-5 flex gap-3">{!selected.is_read && <Button onClick={() => markRead(selected.id)}><Check className="h-4 w-4" />Mark as read</Button>}{selected.email && <Button asChild variant="outline"><a href={`mailto:${selected.email}`}><Mail className="h-4 w-4" />Reply by email</a></Button>}</div>
          </>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
