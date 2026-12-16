import Image from "@/components/ui/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, HeartHandshake, MessageCircle, PackageCheck, ShieldCheck, Sparkles } from "lucide-react";
import { getPageMetadata, getSiteSettings, getTestimonials } from "@/lib/api";
import { whatsappLink } from "@/lib/utils";

export const generateMetadata = () => getPageMetadata("/about", {
  title: "About Us",
  description: "Learn about Paris Bathroom & Kitchen Solutions and our approach to premium bathroom and kitchen products in Nigeria.",
  alternates: { canonical: "/about" },
});

export default async function AboutPage() {
  const [settings, testimonials] = await Promise.all([getSiteSettings(), getTestimonials()]);
  const chat = whatsappLink(settings.whatsapp_number, "Hello Paris Bathroom & Kitchen Solutions, I would like to speak with your team.");

  return (
    <>
      <section className="relative overflow-hidden bg-navy py-24 text-white lg:py-32">
        {settings.hero_image_url && <Image src={settings.hero_image_url} alt="Premium interior" fill sizes="100vw" className="object-cover opacity-25" />}
        <div className="container-px relative">
          <p className="eyebrow text-gold">About us</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl leading-tight sm:text-5xl">Thoughtful products for spaces that matter.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory/75">{settings.about_story}</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-px grid gap-14 lg:grid-cols-2 lg:items-center">
          <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
            {settings.hero_image_url && <Image src={settings.hero_image_url} alt="Paris Bathroom and Kitchen Solutions showroom inspiration" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />}
          </div>
          <div>
            <p className="eyebrow">Our mission</p>
            <h2 className="mt-3 font-display text-3xl text-navy sm:text-4xl">Quality, comfort and contemporary style</h2>
            <p className="mt-5 leading-relaxed text-navy/65">{settings.about_mission}</p>
            <p className="mt-4 leading-relaxed text-navy/65">We help customers compare products, understand options and place enquiries through a simple WhatsApp conversation. Our team confirms availability, delivery and payment details before any order is fulfilled.</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {[
                { icon: Sparkles, title: "Our products", text: "Bathroom fittings, kitchen accessories, sanitary ware, vanity cabinets, faucets, showers and more." },
                { icon: HeartHandshake, title: "Our customers", text: "Homeowners, contractors, architects, interior designers, hotels and property managers." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="border-l-2 border-gold pl-5">
                  <Icon className="h-5 w-5 text-gold-dark" />
                  <h3 className="mt-3 font-display text-lg text-navy">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy/60">{text}</p>
                </div>
              ))}
            </div>
            <Link href="/contact" className="btn-primary mt-9">Contact Our Team <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      <section className="section-pad bg-ivory/60">
        <div className="container-px">
          <div className="mx-auto max-w-2xl text-center"><p className="eyebrow">Why choose us</p><h2 className="mt-3 font-display text-3xl text-navy">A simple, transparent experience</h2></div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ShieldCheck, title: "Quality products", text: "Product details, materials and finishes shared clearly so you can compare with confidence." },
              { icon: BadgeCheck, title: "Competitive pricing", text: "Current prices shown in Naira, with discounts highlighted when available." },
              { icon: MessageCircle, title: "WhatsApp support", text: "Ask questions and complete your order in the app you already use." },
              { icon: PackageCheck, title: "Project enquiries", text: "Bulk quote requests for developers, contractors and hospitality projects." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-white p-7 shadow-card"><Icon className="h-6 w-6 text-gold-dark" /><h3 className="mt-5 font-display text-lg text-navy">{title}</h3><p className="mt-2 text-sm leading-relaxed text-navy/60">{text}</p></div>
            ))}
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="section-pad">
          <div className="container-px"><div className="mx-auto max-w-2xl text-center"><p className="eyebrow">Approved reviews</p><h2 className="mt-3 font-display text-3xl text-navy">What customers say</h2></div>
            <div className="mx-auto mt-10 grid max-w-5xl gap-6 md:grid-cols-3">
              {testimonials.slice(0, 3).map((item) => (
                <figure key={item.id} className="border border-navy/10 p-6"><div className="text-gold">{"★".repeat(item.rating)}</div><blockquote className="mt-3 font-display text-base leading-relaxed text-navy">“{item.quote}”</blockquote><figcaption className="mt-4 text-xs font-semibold uppercase tracking-wider text-navy/50">{item.customer_name}{item.location && ` · ${item.location}`}</figcaption></figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-navy py-16 text-ivory">
        <div className="container-px flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div><h2 className="font-display text-3xl text-white">Ready to discuss a space or project?</h2><p className="mt-2 text-sm text-ivory/60">Our team is one message away.</p></div>
          <a href={chat} target="_blank" rel="noopener noreferrer" className="btn-gold"><MessageCircle className="h-4 w-4" />Chat With Us</a>
        </div>
      </section>
    </>
  );
}
