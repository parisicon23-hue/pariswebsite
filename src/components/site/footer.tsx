import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Music2, Phone } from "lucide-react";
import { Logo } from "./logo";
import type { SiteSettings } from "@/lib/types";
import { normalisePhone } from "@/lib/utils";

export function Footer({ settings }: { settings: SiteSettings }) {
  const wa = normalisePhone(settings.whatsapp_number);
  const instagramHandle = settings.instagram_url.match(/^https?:\/\/(?:www\.)?instagram\.com\/([\w.]+)\/?(?:[?#].*)?$/i)?.[1];
  return (
    <footer className="bg-navy text-ivory">
      <div className="container-px grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4 lg:py-20">
        <div>
          <Logo logoUrl={settings.logo_url} light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ivory/60">{settings.tagline}</p>
          {settings.is_demo ? (
            <p className="mt-3 text-xs leading-relaxed text-ivory/50">Demonstration catalogue. Products, prices and reviews are for preview.</p>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-ivory/60">Bathroom fittings, kitchen solutions, bathtubs, showers, water closets, gas burners, ovens and microwaves.</p>
          )}
        </div>
        <div>
          <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">Explore</h3>
          <ul className="space-y-3 text-sm text-ivory/65">
            {[["Shop All", "/shop"], ["Bathroom", "/shop?department=bathroom"], ["Kitchen", "/shop?department=kitchen"], ["Collections", "/collections"], ["About Us", "/about"], ["Contact Us", "/contact"]].map(([label, href]) => (
              <li key={label}><Link href={href} className="transition hover:text-gold">{label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">Get in touch</h3>
          <ul className="space-y-4 text-sm text-ivory/65">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>{settings.address || "Address to be confirmed"}</span></li>
            {settings.phone && <li className="flex gap-3"><Phone className="h-4 w-4 shrink-0 text-gold" /><a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-gold">{settings.phone}</a></li>}
            {settings.email && <li className="flex gap-3"><Mail className="h-4 w-4 shrink-0 text-gold" /><a href={`mailto:${settings.email}`} className="hover:text-gold">{settings.email}</a></li>}
            {wa && <li className="flex gap-3"><MessageCircle className="h-4 w-4 shrink-0 text-gold" /><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="hover:text-gold">WhatsApp +{wa}</a></li>}
          </ul>
        </div>
        <div>
          <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">Follow along</h3>
          {settings.instagram_url && <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="mb-4 flex items-center gap-3 text-sm text-ivory/70 hover:text-gold"><Instagram className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />{instagramHandle ? `@${instagramHandle}` : "Instagram"}</a>}
          {(settings.facebook_url || settings.tiktok_url) && <div className="mb-6 flex gap-3">
            {settings.facebook_url && <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-10 w-10 items-center justify-center border border-ivory/20 text-ivory/70 transition hover:border-gold hover:text-gold"><Facebook className="h-4 w-4" /></a>}
            {settings.tiktok_url && <a href={settings.tiktok_url} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="flex h-10 w-10 items-center justify-center border border-ivory/20 text-ivory/70 transition hover:border-gold hover:text-gold"><Music2 className="h-4 w-4" /></a>}
          </div>}
          {settings.business_hours && <p className="text-xs leading-relaxed text-ivory/50">{settings.business_hours}</p>}
          <Link href="/contact" className="mt-4 inline-block text-sm font-semibold text-gold hover:text-ivory">Request a Quote →</Link>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-px flex flex-col gap-3 py-6 text-xs text-ivory/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Paris Bathrooms and Kitchen Solutions. All rights reserved.{!settings.is_demo && " · BN 8399311"}</p>
          <p>Developed by RichdadX Tech Services.</p>
        </div>
      </div>
    </footer>
  );
}
