"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { getAdminJson } from "@/lib/api";

type Row = { id: number; name: string; slug: string; description?: string; is_active?: boolean; sort_order?: number; parent?: number | null };

export function SimpleManager({
  endpoint,
  title,
  description,
  withDescription = false,
}: {
  endpoint: string;
  title: string;
  description: string;
  withDescription?: boolean;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const data = await getAdminJson<Row[] | { results: Row[] }>(`${endpoint}${endpoint.includes("?") ? "&" : "?"}page_size=100`);
      setRows(Array.isArray(data) ? data : data.results || []);
    } catch (err) { setMessage((err as Error).message); }
  }

  useEffect(() => { load(); }, [endpoint]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    try {
      const payload = withDescription ? { name, description: desc } : { name, description: desc };
      if (editing) await getAdminJson(`${endpoint}${editing}/`, { method: "PATCH", body: JSON.stringify(payload) });
      else await getAdminJson(endpoint, { method: "POST", body: JSON.stringify(payload) });
      setName(""); setDesc(""); setEditing(null); setMessage("Saved successfully."); await load();
    } catch (err) { setMessage((err as Error).message); }
  }

  function edit(row: Row) { setEditing(row.id); setName(row.name); setDesc(row.description || ""); }

  async function remove(id: number) {
    try { await getAdminJson(`${endpoint}${id}/`, { method: "DELETE", body: "{}" }); await load(); setMessage("Item deleted."); }
    catch (err) { setMessage((err as Error).message); }
  }

  return (
    <div>
      <p className="eyebrow">Catalogue</p>
      <h1 className="mt-2 font-display text-3xl text-navy">{title}</h1>
      <p className="mt-1 text-sm text-navy/50">{description}</p>
      {message && <p className="mt-5 rounded-sm bg-white p-3 text-sm text-navy/60" role="status">{message}</p>}
      <div className="mt-7 grid gap-6 lg:grid-cols-[340px_1fr]">
        <form onSubmit={submit} className="h-fit border border-navy/10 bg-white p-6">
          <h2 className="font-display text-xl text-navy">{editing ? "Edit" : "Add new"}</h2>
          <div className="mt-5 space-y-4">
            <div><label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy/70">Name</label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
            {withDescription && <div><label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy/70">Description / SEO notes</label><Textarea value={desc} onChange={(e) => setDesc(e.target.value)} /></div>}
            <div className="flex gap-2"><Button type="submit" className="flex-1"><Plus className="h-4 w-4" />{editing ? "Save" : "Add"}</Button>{editing && <Button type="button" variant="ghost" onClick={() => { setEditing(null); setName(""); setDesc(""); }}>Cancel</Button>}</div>
          </div>
        </form>
        <div className="border border-navy/10 bg-white">
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-navy/10 bg-ivory/40 text-xs uppercase tracking-wider text-navy/45"><tr><th className="py-3 pl-5">Name</th><th>Slug</th><th className="pr-5 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-navy/5">{rows.map((row) => (
              <tr key={row.id}><td className="py-4 pl-5 font-semibold text-navy">{row.name}</td><td className="text-navy/45">/{row.slug}</td><td className="pr-5 text-right"><button onClick={() => edit(row)} className="p-2 text-navy/45 hover:text-navy" aria-label="Edit"><Pencil className="h-4 w-4" /></button><button onClick={() => remove(row.id)} className="p-2 text-red-700/60 hover:text-red-700" aria-label="Delete"><Trash2 className="h-4 w-4" /></button></td></tr>
            ))}{rows.length === 0 && <tr><td colSpan={3} className="py-10 text-center text-navy/45">Nothing added yet.</td></tr>}</tbody>
          </table></div>
        </div>
      </div>
    </div>
  );
}
