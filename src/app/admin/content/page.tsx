"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { getAdminJson } from "@/lib/api";
import type { SiteSettings } from "@/lib/types";

export default function AdminContentPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<{ logo?: File; hero?: File }>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getAdminJson<SiteSettings>("/v1/content/settings/").then((data) => {
      setSettings(data);
      const record: Record<string, string> = {};
      Object.entries(data).forEach(([key, value]) => {
        if (typeof value === "string") record[key] = value;
      });
      setForm(record);
    }).catch((err) => setMessage(err.message));
  }, []);

  const set = (key: string, value: string) => setForm((state) => ({ ...state, [key]: value }));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (!["logo", "hero_image", "logo_url", "hero_image_url", "updated_at", "id"].includes(key)) body.append(key, value);
      });
      if (files.logo) body.append("logo", files.logo);
      if (files.hero) body.append("hero_image", files.hero);
      const updated = await getAdminJson<SiteSettings>("/v1/content/settings/", { method: "PATCH", body });
      setSettings(updated);
      setMessage("Website settings saved successfully.");
    } catch (err) { setMessage((err as Error).message); }
    finally { setSaving(false); }
  }

  if (!settings) return <div className="skeleton h-96 w-full" />;

  const group = (title: string, fields: Array<[string, string, "text" | "textarea"]>) => (
    <section className="border border-navy/10 bg-white p-6">
      <h2 className="font-display text-xl text-navy">{title}</h2>
      <div className="mt-5 space-y-4">{fields.map(([key, label, type]) => (
        <div key={key}><Label htmlFor={`s-${key}`}>{label}</Label>{type === "textarea" ? <Textarea id={`s-${key}`} value={form[key] || ""} onChange={(e) => set(key, e.target.value)} className="min-h-28" /> : <Input id={`s-${key}`} value={form[key] || ""} onChange={(e) => set(key, e.target.value)} />}</div>
      ))}</div>
    </section>
  );

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Website</p><h1 className="mt-2 font-display text-3xl text-navy">Content management</h1><p className="mt-1 text-sm text-navy/50">Edit homepage messaging, contact details, policies and integrations.</p></div><Button type="submit" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save changes</Button></div>
      {message && <p className={`rounded-sm p-3 text-sm ${message.includes("success") ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`} role="status">{message}</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        {group("Brand & announcement", [["site_name", "Site name", "text"], ["tagline", "Tagline", "text"], ["announcement", "Announcement bar", "text"], ["announcement_link", "Announcement link", "text"]])}
        {group("Homepage hero", [["hero_headline", "Hero headline", "text"], ["hero_description", "Hero description", "textarea"], ["hero_primary_cta", "Primary CTA label", "text"], ["hero_primary_link", "Primary CTA link", "text"], ["hero_secondary_cta", "Secondary CTA label", "text"], ["hero_secondary_link", "Secondary CTA link (leave blank for WhatsApp)", "text"]])}
        <section className="border border-navy/10 bg-white p-6"><h2 className="font-display text-xl text-navy">Brand assets</h2><div className="mt-5 space-y-4"><div><Label htmlFor="s-logo">Logo image</Label><Input id="s-logo" type="file" accept="image/*" onChange={(e) => setFiles({ ...files, logo: e.target.files?.[0] })} /></div><div><Label htmlFor="s-hero">Hero image</Label><Input id="s-hero" type="file" accept="image/*" onChange={(e) => setFiles({ ...files, hero: e.target.files?.[0] })} /></div></div></section>
        {group("Contact & WhatsApp", [["whatsapp_number", "WhatsApp number (digits only, country code)", "text"], ["phone", "Telephone", "text"], ["email", "Email", "text"], ["address", "Business address", "textarea"], ["business_hours", "Business hours", "text"]])}
        {group("Links & integrations", [["site_url", "Site URL", "text"], ["instagram_url", "Instagram URL", "text"], ["facebook_url", "Facebook URL", "text"], ["tiktok_url", "TikTok URL", "text"], ["google_maps_embed", "Google Maps embed URL", "textarea"], ["ga_measurement_id", "GA4 measurement ID", "text"], ["meta_pixel_id", "Meta Pixel ID", "text"], ["search_console_verification", "Search Console verification", "text"]])}
        {group("About us", [["about_story", "Our story", "textarea"], ["about_mission", "Our mission", "textarea"]])}
        {group("Policies", [["delivery_policy", "Delivery policy", "textarea"], ["return_policy", "Return policy", "textarea"], ["privacy_policy", "Privacy policy", "textarea"]])}
        {group("SEO", [["seo_title", "Default meta title", "text"], ["seo_description", "Default meta description", "textarea"]])}
      </div>
    </form>
  );
}
