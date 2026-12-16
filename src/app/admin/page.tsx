"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CircleDollarSign, Handshake, Package, ShoppingCart, TrendingUp } from "lucide-react";
import { getAdminJson } from "@/lib/api";
import { formatNaira } from "@/lib/utils";

type Stats = {
  products: { total: number; active: number; draft: number; out_of_stock: number; contact_for_price: number };
  enquiries: { total: number; checkout_initiated: number; pending: number; confirmed: number; completed: number; estimated_value: string };
  whatsapp_clicks: number;
  most_viewed: { id: number; name: string; slug: string; view_count: number }[];
  most_requested: { product_name: string; requested: number }[];
  recent_activity: { id: number; action: string; model_name: string; description: string; created_at: string; user_name?: string }[];
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminJson<Stats>("/v1/core/dashboard/").then(setStats).catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="rounded-sm border border-red-200 bg-red-50 p-5 text-sm text-red-800">{error}</div>;
  if (!stats) return <div className="skeleton h-96 w-full" />;

  const cards = [
    { label: "Total products", value: stats.products.total, note: `${stats.products.active} active · ${stats.products.draft} drafts`, icon: Package, href: "/admin/products" },
    { label: "Out of stock", value: stats.products.out_of_stock, note: "Needs attention", icon: ShoppingCart, href: "/admin/products?available=false" },
    { label: "Order enquiries", value: stats.enquiries.total, note: `${stats.enquiries.pending} pending · ${stats.enquiries.confirmed} confirmed`, icon: Handshake, href: "/admin/orders" },
    { label: "WhatsApp checkout clicks", value: stats.whatsapp_clicks, note: "Enquiries with a recorded handoff", icon: ArrowUpRight, href: "/admin/orders" },
    { label: "Estimated value", value: formatNaira(stats.enquiries.estimated_value), note: `${stats.enquiries.completed} completed`, icon: CircleDollarSign, href: "/admin/orders" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Overview</p><h1 className="mt-2 font-display text-3xl text-navy">Dashboard</h1><p className="mt-1 text-sm text-navy/50">Your catalogue and enquiry activity at a glance.</p></div>
        <Link href="/admin/products/new" className="btn-primary">Add new product <ArrowUpRight className="h-4 w-4" /></Link>
      </div>

      <div className="mt-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, note, icon: Icon, href }) => (
          <Link key={label} href={href} className="group border border-navy/10 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-lift">
            <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-wider text-navy/45">{label}</span><Icon className="h-5 w-5 text-gold-dark" /></div>
            <p className="mt-4 font-display text-3xl text-navy">{value}</p>
            <p className="mt-2 text-xs text-navy/45">{note}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="border border-navy/10 bg-white p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between"><h2 className="font-display text-xl text-navy">Most viewed products</h2><TrendingUp className="h-4 w-4 text-gold-dark" /></div>
          {stats.most_viewed.length === 0 ? <p className="text-sm text-navy/45">No views recorded yet.</p> : (
            <ul className="divide-y divide-navy/5">
              {stats.most_viewed.map((product) => (
                <li key={product.id} className="flex items-center justify-between py-3 text-sm">
                  <Link href={`/product/${product.slug}`} target="_blank" className="text-navy hover:text-gold-dark">{product.name}</Link>
                  <span className="font-semibold text-navy/50">{product.view_count} views</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border border-navy/10 bg-white p-6">
          <h2 className="mb-5 font-display text-xl text-navy">Most requested</h2>
          {stats.most_requested.length === 0 ? <p className="text-sm text-navy/45">No enquiries yet.</p> : (
            <ul className="space-y-4">{stats.most_requested.map((item) => (
              <li key={item.product_name} className="flex justify-between gap-3 text-sm"><span className="text-navy/70">{item.product_name}</span><span className="font-semibold text-gold-dark">{item.requested}×</span></li>
            ))}</ul>
          )}
        </div>
      </div>

      <div className="mt-6 border border-navy/10 bg-white p-6">
        <h2 className="mb-5 font-display text-xl text-navy">Recent activity</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy/10 text-xs uppercase tracking-wider text-navy/40"><tr><th className="py-3">When</th><th>User</th><th>Action</th><th>Details</th></tr></thead>
            <tbody className="divide-y divide-navy/5">
              {stats.recent_activity.map((item) => (
                <tr key={item.id} className="text-navy/65"><td className="py-3 pr-4 whitespace-nowrap">{item.created_at}</td><td className="pr-4">{item.user_name || "System"}</td><td className="pr-4">{item.action}</td><td>{item.description || `${item.model_name} ${item.id}`}</td></tr>
              ))}
              {stats.recent_activity.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-navy/45">No activity recorded.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
