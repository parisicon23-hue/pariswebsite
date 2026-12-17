import type { Metadata } from "next";
import { connection } from "next/server";
import "./globals.css";
import { getSiteSettings } from "@/lib/api";
import { storefrontOrigin } from "@/lib/seo";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { WhatsAppFloat } from "@/components/site/whatsapp-float";
import { AnalyticsScripts } from "@/components/site/analytics-scripts";

import { PublicOnly } from "@/components/site/public-only";
import { StructuredData } from "@/components/site/structured-data";

export const revalidate = 120;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(storefrontOrigin),
    title: { default: settings.seo_title || settings.site_name, template: `%s | ${settings.site_name}` },
    icons: { icon: "/favicon.ico" },
    description: settings.seo_description || settings.hero_description,
    robots: { index: !settings.is_demo, follow: !settings.is_demo },
    verification: settings.search_console_verification ? { google: settings.search_console_verification } : undefined,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const settings = await getSiteSettings();
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": settings.address && !settings.address.includes("demonstration") ? ["Organization", "LocalBusiness"] : "Organization",
    address: settings.address && !settings.address.includes("demonstration") ? settings.address : undefined,
    name: settings.site_name,
    url: storefrontOrigin,
    logo: new URL(settings.logo_url || "/brand-logo.png", storefrontOrigin).href,
    description: settings.seo_description || settings.hero_description,
    email: settings.email || undefined,
    telephone: settings.phone || undefined,
    sameAs: [settings.instagram_url, settings.facebook_url, settings.tiktok_url].filter(Boolean),
  };

  return (
    <html lang="en-NG">
      <body>
        <PublicOnly><StructuredData data={organizationSchema} /></PublicOnly>
        <PublicOnly><AnalyticsScripts gaId={settings.ga_measurement_id} pixelId={settings.meta_pixel_id} /></PublicOnly>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-navy">Skip to content</a>
        <PublicOnly>
          {settings.is_demo && <p className="bg-ivory px-4 py-2 text-center text-xs font-medium text-navy">Demonstration store. Products, prices and contact details are for preview.</p>}
          <Header settings={settings} />
        </PublicOnly>
        <main id="main-content">{children}</main>
        <PublicOnly>
          <Footer settings={settings} />
          <CartDrawer whatsappNumber={settings.whatsapp_number} />
          <WhatsAppFloat number={settings.whatsapp_number} />
        </PublicOnly>
      </body>
    </html>
  );
}
