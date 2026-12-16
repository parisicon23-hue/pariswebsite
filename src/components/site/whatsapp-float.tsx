"use client";

import { MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { normalisePhone } from "@/lib/utils";

export function WhatsAppFloat({ number }: { number: string }) {
  const digits = normalisePhone(number);
  if (!digits) return null;
  const message = "Hello Paris Bathroom & Kitchen Solutions, I have a question about your products.";
  return (
    <a
      href={`https://wa.me/${digits}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent("whatsapp_clicked", { placement: "floating" })}
      className="group fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-navy shadow-lift transition-transform hover:scale-110 focus-visible:ring-4 focus-visible:ring-whatsapp/30 sm:bottom-7 sm:right-7"
      aria-label="Chat with us on WhatsApp"
    >
      <MessageCircle className="h-6 w-6" />
      <span className="pointer-events-none absolute right-16 hidden whitespace-nowrap rounded-sm bg-navy px-3 py-2 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100 sm:block">Chat With Us</span>
    </a>
  );
}
