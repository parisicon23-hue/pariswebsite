import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/api";
import { storefrontOrigin } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  if (settings.is_demo) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
    sitemap: `${storefrontOrigin}/sitemap.xml`,
  };
}
