import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  if (settings.is_demo) return { rules: { userAgent: "*", disallow: "/" } };
  const base = (settings.site_url || "http://localhost:3000").replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
