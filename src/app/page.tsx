import Image from "@/components/ui/image";
import { StructuredData } from "@/components/site/structured-data";
import { QuoteLink } from "@/components/site/quote-link";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, Headphones, MessageCircle, PackageCheck, ShieldCheck, Sparkles, Truck, Users } from "lucide-react";
import { getBanners, getCategories, getCollections, getPageMetadata, getProducts, getSiteSettings, getTestimonials } from "@/lib/api";
import { storefrontOrigin } from "@/lib/seo";
import { ProductCard } from "@/components/product/product-card";
import { whatsappLink } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata() {
  const settings = await getSiteSettings();
  const title = settings.seo_title || `Bathroom & Kitchen Fittings in Nigeria | ${settings.site_name}`;
  const metadata = await getPageMetadata("/", {
    title,
    description: settings.seo_description || "Shop bathroom fittings, sanitary ware, kitchen sinks and accessories in Nigeria. Order or request a bulk quote via WhatsApp.",
  });
  return { ...metadata, title: { absolute: typeof metadata.title === "string" ? metadata.title : title } };
}

const reasons = [
  { icon: ShieldCheck, title: "Quality Products", text: "Carefully selected bathroom and kitchen products for modern spaces." },
  { icon: BadgeCheck, title: "Competitive Pricing", text: "Transparent prices and clear enquiries for every budget." },
  { icon: Headphones, title: "Dedicated Customer Support", text: "Our team answers product, availability and delivery questions." },
  { icon: MessageCircle, title: "Convenient WhatsApp Ordering", text: "Build your cart and send a complete order in one message." },
  { icon: PackageCheck, title: "Bulk Purchase Enquiries", text: "Tailored quotes for projects, hotels and wholesale buyers." },
  { icon: Truck, title: "Delivery Assistance", text: "Share your location and we will confirm available delivery options." },
];

export default async function HomePage() {
  const [settings, categories, featured, arrivals, promos, testimonials, collections] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getProducts({ featured: true, page_size: 8 }),
    getProducts({ sort: "newest", page_size: 4 }),
    getBanners(),
    getTestimonials(),
    getCollections(),
  ]);

  const chatLink = whatsappLink(settings.whatsapp_number, "Hello Paris Bathroom & Kitchen Solutions, I would like to know more about your collections.");
  const quoteLink = whatsappLink(
    settings.whatsapp_number,
    "Hello Paris Bathroom & Kitchen Solutions,\n\nI would like to request a bulk quote.\n\nProject type:\nProducts and quantities:\nDelivery location:\nPreferred timeline:\n\nPlease send availability and pricing.",
  );

  return (
    <>
      {settings.announcement && (
        <div className="bg-navy py-2.5 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-ivory/90 sm:text-xs">
          {settings.announcement_link ? <Link href={settings.announcement_link} className="hover:text-gold">{settings.announcement} <ArrowRight className="ml-1 inline h-3 w-3" /></Link> : settings.announcement}
        </div>
      )}

      <section className="relative min-h-[620px] overflow-hidden bg-navy text-white lg:min-h-[720px]">
        <div className="absolute inset-0">
          <Image src={settings.hero_image_url && (!settings.is_demo || !settings.hero_image_url.endsWith("/content/hero.webp")) ? settings.hero_image_url : "/images/bathroom-editorial.webp"} alt="Travertine bathroom with oak cabinetry and brass fittings" fill priority sizes="100vw" className="object-cover object-[65%_center] opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/20" />
        </div>
        <div className="container-px relative flex min-h-[620px] flex-col justify-center py-20 lg:min-h-[720px]">
          <div className="max-w-3xl animate-fade-up">
            <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold"><span className="h-px w-10 bg-gold" /> Premium Bathroom &amp; Kitchen Solutions</p>
            <h1 className="font-display text-4xl leading-[1.08] sm:text-5xl lg:text-[68px]">{settings.hero_headline}</h1>
            <p className="mt-7 max-w-2xl text-base leading-relaxed text-ivory/80 sm:text-lg">{settings.hero_description}</p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href={settings.hero_primary_link || "/shop"} className="btn-gold">{settings.hero_primary_cta || "Shop Collection"}<ArrowRight className="h-4 w-4" /></Link>
              <a href={settings.hero_secondary_link || chatLink} target="_blank" rel="noopener noreferrer" className="btn border border-ivory/40 text-white hover:border-gold hover:bg-white/10"><MessageCircle className="h-4 w-4" />{settings.hero_secondary_cta || "Chat With Us"}</a>
            </div>

          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-px">
          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Explore by category</p>
              <h2 className="mt-3 font-display text-3xl text-navy sm:text-4xl">Everything your space needs</h2>
            </div>
            <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-gold-dark">View all products <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {categories.map((category) => (
              <Link key={category.id} href={`/shop?category=${category.slug}`} className="group relative aspect-[4/5] overflow-hidden bg-ivory card-hover">
                {category.image_url && <Image src={category.image_url} alt={category.name} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <h3 className="font-display text-base leading-snug text-white sm:text-lg">{category.name}</h3>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gold opacity-0 transition group-hover:opacity-100">Explore <ArrowRight className="h-3 w-3" /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-ivory/60">
        <div className="container-px">
          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Handpicked for you</p>
              <h2 className="mt-3 font-display text-3xl text-navy sm:text-4xl">Featured products</h2>
            </div>
            <Link href="/shop?sort=featured" className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-gold-dark">Shop featured <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {featured.results.slice(0, 8).map((product, index) => <ProductCard key={product.id} product={product} whatsappNumber={settings.whatsapp_number} priority={index < 2} />)}
          </div>
        </div>
      </section>

      {promos.length > 0 && (
        <section className="container-px section-pad">
          <div className="grid gap-6 lg:grid-cols-2">
            {promos.slice(0, 2).map((banner) => (
              <div key={banner.id} className="group relative min-h-[340px] overflow-hidden bg-navy">
                {banner.image_url && <Image src={banner.image_url} alt={banner.title} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover opacity-60 transition-transform duration-700 group-hover:scale-105" />}
                <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/50 to-transparent" />
                <div className="relative flex h-full min-h-[340px] flex-col justify-end p-8 sm:p-10">
                  {banner.eyebrow && <p className="eyebrow mb-3 text-gold">{banner.eyebrow}</p>}
                  <h3 className="max-w-md font-display text-3xl text-white sm:text-4xl">{banner.title}</h3>
                  <p className="mt-3 max-w-md text-sm text-ivory/75">{banner.subtitle}</p>
                  <Link href={banner.cta_link || "/shop"} className="mt-6 inline-flex w-fit items-center gap-2 border-b border-gold pb-1 text-sm font-semibold text-gold">{banner.cta_label || "Explore"} <ArrowRight className="h-4 w-4" /></Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section-pad bg-white">
        <div className="container-px">
          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Just landed</p>
              <h2 className="mt-3 font-display text-3xl text-navy sm:text-4xl">New arrivals</h2>
            </div>
            <Link href="/shop?sort=newest" className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-gold-dark">See all new products <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {arrivals.results.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} whatsappNumber={settings.whatsapp_number} />)}
          </div>
        </div>
      </section>

      <section className="section-pad bg-navy text-ivory">
        <div className="container-px">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-gold">Why choose us</p>
            <h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">A smoother way to source beautiful spaces</h2>
          </div>
          <div className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/40 text-gold"><Icon className="h-5 w-5" /></span>
                <div><h3 className="font-display text-lg text-white">{title}</h3><p className="mt-2 text-sm leading-relaxed text-ivory/60">{text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="bulk-orders" className="section-pad bg-ivory">
        <div className="container-px grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">For professionals</p>
            <h2 className="mt-3 font-display text-3xl text-navy sm:text-4xl">Bulk orders &amp; project enquiries</h2>
            <p className="mt-5 max-w-xl leading-relaxed text-navy/65">We work with homeowners, real estate developers, building contractors, architects, interior designers, hotels, property managers and wholesale buyers. Tell us what you need and our team will confirm availability and pricing.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <QuoteLink href={quoteLink} className="btn-gold"><MessageCircle className="h-4 w-4" />Request a Quote</QuoteLink>
              <Link href="/contact" className="btn-outline">Contact Our Team <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Building2, label: "Real estate developers" },
              { icon: Users, label: "Contractors & architects" },
              { icon: Sparkles, label: "Interior designers" },
              { icon: PackageCheck, label: "Hotels & property managers" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex min-h-32 flex-col justify-between border border-navy/10 bg-white p-5 transition hover:border-gold">
                <Icon className="h-6 w-6 text-gold-dark" />
                <p className="text-sm font-semibold text-navy">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="section-pad">
          <div className="container-px">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow">Customer voices</p>
              <h2 className="mt-3 font-display text-3xl text-navy sm:text-4xl">Approved customer testimonials</h2>
              <p className="mt-3 text-sm text-navy/55">Only genuine, approved reviews are published.</p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {testimonials.slice(0, 3).map((testimonial) => (
                <figure key={testimonial.id} className="flex h-full flex-col border border-navy/10 bg-white p-7">
                  <div className="mb-4 text-gold">{"★".repeat(testimonial.rating)}</div>
                  <blockquote className="flex-1 font-display text-lg leading-relaxed text-navy">“{testimonial.quote}”</blockquote>
                  <figcaption className="mt-6 border-t border-navy/10 pt-4 text-sm"><span className="font-semibold text-navy">{testimonial.customer_name}</span>{testimonial.location && <span className="text-navy/50"> — {testimonial.location}</span>}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {(settings.instagram_url || settings.facebook_url || settings.tiktok_url) && <section className="border-t border-navy/10 bg-ivory/50 py-14">
        <div className="container-px flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="eyebrow">Stay connected</p>
            <h2 className="mt-2 font-display text-2xl text-navy">Inspiration, new arrivals and project ideas</h2>
          </div>
          <div className="flex gap-3">
            {[["Instagram", settings.instagram_url], ["Facebook", settings.facebook_url], ["TikTok", settings.tiktok_url]].filter(([, url]) => url).map(([label, url]) => (
              <a key={label} href={String(url)} target="_blank" rel="noopener noreferrer" className="border border-navy/20 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-navy transition hover:border-gold hover:text-gold-dark">{label}</a>
            ))}
          </div>
        </div>
      </section>}

      {collections.some((collection) => collection.featured) && <section className="section-pad bg-ivory/60">
        <div className="container-px">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl text-navy">Featured collections</h2>
            <Link href="/collections" className="text-sm font-semibold underline">All collections</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {collections.filter((collection) => collection.featured).map((collection) => <Link key={collection.id} href={`/collections/${collection.slug}`} className="block border border-navy/10 bg-white">
              {collection.image_url && <div className="relative aspect-[4/3]"><Image src={collection.image_url} alt={collection.name} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" /></div>}
              <div className="p-6"><h3 className="font-display text-2xl text-navy">{collection.name}</h3><p className="mt-2 text-sm text-navy/70">{collection.description}</p></div>
            </Link>)}
          </div>
        </div>
      </section>}
      {featured.results.length > 0 && <StructuredData data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Featured bathroom and kitchen products",
        itemListElement: featured.results.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: product.name,
          url: `${storefrontOrigin}/product/${product.slug}`,
        })),
      }} />}
    </>
  );
}
