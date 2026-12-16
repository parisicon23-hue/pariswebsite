"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { getAdminJson } from "@/lib/api";

type Log = { id: number; created_at: string; user_name?: string; action: string; model_name: string; object_id: string; description: string; ip_address: string };

export default function AdminAuditPage() {
  const [rows, setRows] = useState<Log[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getAdminJson<{ results: Log[] }>("/v1/core/audit-logs/?page_size=100").then((data) => setRows(data.results || [])).catch((err) => setMessage(err.message));
  }, []);

  return (
    <div>
      <p className="eyebrow">Security</p><h1 className="mt-2 font-display text-3xl text-navy">Activity log</h1><p className="mt-1 text-sm text-navy/50">Important administrative actions are recorded for accountability.</p>
      {message && <p className="mt-5 rounded-sm bg-red-50 p-3 text-sm text-red-800">{message}</p>}
      <div className="mt-7 overflow-x-auto border border-navy/10 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-navy/10 bg-ivory/40 text-xs uppercase tracking-wider text-navy/45"><tr><th className="py-3 pl-5">When</th><th>User</th><th>Action</th><th>Record</th><th>Details</th><th>IP</th></tr></thead><tbody className="divide-y divide-navy/5">{rows.map((row) => (
          <tr key={row.id} className="text-navy/65"><td className="py-3 pl-5 whitespace-nowrap text-xs">{row.created_at}</td><td>{row.user_name || "System"}</td><td><span className="font-semibold text-navy">{row.action}</span></td><td>{row.model_name} {row.object_id ? `#${row.object_id}` : ""}</td><td>{row.description}</td><td className="text-xs text-navy/40">{row.ip_address || "—"}</td></tr>
        ))}{rows.length === 0 && <tr><td colSpan={6} className="py-10 text-center text-navy/45"><ShieldCheck className="mx-auto mb-2 h-6 w-6 text-navy/25" />No activity recorded.</td></tr>}</tbody></table>
      </div>
    </div>
  );
}
