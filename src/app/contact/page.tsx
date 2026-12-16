import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { getFAQs, getPageMetadata, getSiteSettings } from "@/lib/api";
import { QuoteLink } from "@/components/site/quote-link";
import { ContactForm } from "@/components/contact/contact-form";
import { whatsappLink } from "@/lib/utils";

export const generateMetadata = () => getPageMetadata("/contact", {
  title: "Contact Us",
  description: "Contact Paris Bathroom & Kitchen Solutions by WhatsApp, phone or email for product and bulk order enquiries.",
  alternates: { canonical: "/contact" },
});

export default async function ContactPage() {
  const [settings, faqs] = await Promise.all([getSiteSettings(), getFAQs()]);
  const wa = whatsappLink(settings.whatsapp_number, "Hello Paris Bathroom & Kitchen Solutions, I would like to speak with your team.");
  const quote = whatsappLink(settings.whatsapp_number, "Hello Paris Bathroom & Kitchen Solutions,\n\nI would like to request a quote.\nProduct(s) and quantities:\nDelivery location:\nProject timeline:\n\nThank you.");
  const mapSrc = settings.google_maps_embed || "https://www.google.com/maps?q=Lagos,Nigeria&output=embed";

  return (
    <>
      <section className="border-b border-navy/10 bg-ivory/60 py-14">
        <div className="container-px">
          <p className="eyebrow">Contact us</p>
          <h1 className="mt-3 font-display text-4xl text-navy sm:text-5xl">We&apos;re here to help</h1>
          <p className="mt-4 max-w-2xl text-navy/60">Ask about products, request a quote or share your delivery location. Our team will confirm availability, delivery and payment details.</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-px grid gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-display text-2xl text-navy">Business details</h2>
            <div className="mt-7 space-y-6">
              {[
                { icon: MapPin, label: "Address", value: settings.address || "To be confirmed" },
                { icon: Phone, label: "Telephone", value: settings.phone || "To be confirmed", href: settings.phone ? `tel:${settings.phone.replace(/\s/g, "")}` : undefined },
                { icon: Mail, label: "Email", value: settings.email || "To be confirmed", href: settings.email ? `mailto:${settings.email}` : undefined },
                { icon: Clock, label: "Business hours", value: settings.business_hours || "To be confirmed" },
              ].map(({ icon: Icon, label, value, href }) => (
                <div key={label} className="flex gap-4 border-b border-navy/10 pb-6">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold/40 text-gold-dark"><Icon className="h-5 w-5" /></span>
                  <div><p className="text-xs font-semibold uppercase tracking-wider text-navy/45">{label}</p>{href ? <a href={href} className="mt-1 block text-sm text-navy hover:text-gold-dark">{value}</a> : <p className="mt-1 text-sm text-navy">{value}</p>}</div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><MessageCircle className="h-4 w-4" />Chat on WhatsApp</a>
              <QuoteLink href={quote} className="btn-gold">Request a Quote</QuoteLink>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address || "Lagos, Nigeria")}`} target="_blank" rel="noopener noreferrer" className="btn-outline"><Navigation className="h-4 w-4" />Get Directions</a>
            </div>
            <div className="mt-8 flex gap-3 text-xs font-semibold uppercase tracking-wider text-navy/50">
              {[["Instagram", settings.instagram_url], ["Facebook", settings.facebook_url], ["TikTok", settings.tiktok_url]].filter(([, url]) => url).map(([label, url]) => <a key={label} href={String(url)} target="_blank" rel="noopener noreferrer" className="hover:text-gold-dark">{label}</a>)}
            </div>
          </div>

          <div className="border border-navy/10 bg-white p-7 shadow-card sm:p-10">
            <h2 className="font-display text-2xl text-navy">Send an enquiry</h2>
            <p className="mb-8 mt-2 text-sm text-navy/55">Prefer WhatsApp? Use the buttons above to message our sales team.</p>
            <ContactForm />
          </div>
        </div>
      </section>

      {faqs.length > 0 && <section className="container-px pb-12">
        <h2 className="mb-5 font-display text-2xl text-navy">Frequently asked questions</h2>
        <div className="divide-y divide-navy/10 border-y border-navy/10">
          {faqs.map((faq) => <details key={faq.id} className="py-4"><summary className="cursor-pointer font-semibold text-navy">{faq.question}</summary><p className="mt-2 whitespace-pre-line text-sm text-navy/70">{faq.answer}</p></details>)}
        </div>
      </section>}
      <section className="container-px pb-16">
        <div className="relative h-[380px] overflow-hidden border border-navy/10 sm:h-[460px]">
          <iframe src={mapSrc} title="Business location map" className="h-full w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </section>
    </>
  );
}
