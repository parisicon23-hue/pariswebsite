"use client";

import { trackEvent } from "@/lib/analytics";

export function QuoteLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  if (href === "#") return null;
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={() => trackEvent("quote_requested")}>{children}</a>;
}
