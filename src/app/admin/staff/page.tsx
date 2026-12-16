"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select } from "@/components/ui/input";
import { getAdminJson } from "@/lib/api";
import type { AdminUser } from "@/lib/admin";
import { roleLabels } from "@/lib/admin";

export default function AdminStaffPage() {
  const [rows, setRows] = useState<AdminUser[]>([]);
  const [form, setForm] = useState({ email: "", full_name: "", role: "product_manager", phone: "", password: "" });
  const [message, setMessage] = useState("");

  async function load() {
    try { const data = await getAdminJson<{ results: AdminUser[] }>("/v1/accounts/staff/?page_size=100"); setRows(data.results || []); }
    catch (err) { setMessage((err as Error).message); }
  }
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function create(event: React.FormEvent) {
    event.preventDefault();
    try {
      await getAdminJson("/v1/accounts/staff/", { method: "POST", body: JSON.stringify(form) });
      setForm({ email: "", full_name: "", role: "product_manager", phone: "", password: "" });
      setMessage("Staff account created."); await load();
    } catch (err) { setMessage((err as Error).message); }
  }

  async function remove(id: number) {
    try { await getAdminJson(`/v1/accounts/staff/${id}/`, { method: "DELETE", body: "{}" }); await load(); setMessage("Staff account deleted."); }
    catch (err) { setMessage((err as Error).message); }
  }

  return (
    <div>
      <p className="eyebrow">Security</p><h1 className="mt-2 font-display text-3xl text-navy">Staff management</h1><p className="mt-1 text-sm text-navy/50">Role-based access: Super Administrator, Product Manager, Sales Representative and Content Manager.</p>
      {message && <p className="mt-5 rounded-sm bg-white p-3 text-sm text-navy/60" role="status">{message}</p>}
      <div className="mt-7 grid gap-6 lg:grid-cols-[360px_1fr]">
        <form onSubmit={create} className="h-fit border border-navy/10 bg-white p-6"><h2 className="font-display text-xl text-navy">Add staff member</h2><div className="mt-5 space-y-4">
          <div><Label>Email</Label><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><Label>Full name</Label><Input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
          <div><Label>Role</Label><Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{Object.entries(roleLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</Select></div>
          <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><Label>Temporary password (min. 10 characters)</Label><Input type="password" minLength={10} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <Button type="submit" className="w-full"><Plus className="h-4 w-4" />Create account</Button>
        </div></form>
        <div className="overflow-x-auto border border-navy/10 bg-white"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b border-navy/10 bg-ivory/40 text-xs uppercase tracking-wider text-navy/45"><tr><th className="py-3 pl-5">Name</th><th>Email</th><th>Role</th><th>Status</th><th className="pr-5 text-right">Actions</th></tr></thead><tbody className="divide-y divide-navy/5">{rows.map((row) => (
          <tr key={row.id}><td className="py-4 pl-5 font-semibold text-navy">{row.full_name || "—"}</td><td className="text-navy/60">{row.email}</td><td>{roleLabels[row.role] || row.role}</td><td><Badge variant={row.is_active ? "success" : "danger"}>{row.is_active ? "Active" : "Inactive"}</Badge></td><td className="pr-5 text-right"><button onClick={() => remove(row.id)} className="p-2 text-red-700/60 hover:text-red-700" aria-label="Delete staff"><Trash2 className="h-4 w-4" /></button></td></tr>
        ))}{rows.length === 0 && <tr><td colSpan={5} className="py-10 text-center text-navy/45">No staff accounts.</td></tr>}</tbody></table></div>
      </div>
    </div>
  );
}
