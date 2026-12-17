import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPageMetadata, getSiteSettings } from "@/lib/api";

const pages: Record<string, { title: string; field: "delivery_policy" | "return_policy" | "privacy_policy" }> = {
  delivery: { title: "Delivery Policy", field: "delivery_policy" },
  returns: { title: "Return Policy", field: "return_policy" },
  privacy: { title: "Privacy Policy", field: "privacy_policy" },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) notFound();
  const settings = await getSiteSettings();
  return getPageMetadata(`/policies/${slug}`, {
    title: page.title,
    description: `Read the ${page.title.toLowerCase()} of Paris Bathroom & Kitchen Solutions.`,
    robots: settings[page.field]?.trim() ? undefined : { index: false, follow: true },
  });
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) notFound();
  const settings = await getSiteSettings();
  return (
    <div className="container-px max-w-4xl py-16">
      <p className="eyebrow">Paris Bathroom &amp; Kitchen Solutions</p>
      <h1 className="mt-3 font-display text-4xl text-navy">{page.title}</h1>
      <div className="mt-8 whitespace-pre-line leading-relaxed text-navy/70">{settings[page.field] || "This policy will be published once verified information is supplied."}</div>
      <p className="mt-10 border-t border-navy/10 pt-5 text-xs text-navy/45">Last updated: {new Date().toLocaleDateString("en-NG")} · Development placeholder text may be used until verified policies are supplied.</p>
    </div>
  );
}
