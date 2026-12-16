"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { sendContactEnquiry } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError("");
    try {
      await sendContactEnquiry({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        subject: form.get("subject"),
        message: form.get("message"),
      });
      trackEvent("quote_requested", { source: "contact_form" });
      setSent(true);
      event.currentTarget.reset();
    } catch (err) {
      setError((err as Error).message || "We could not send your message. Please try WhatsApp instead.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) return (
    <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
      <CheckCircle2 className="h-12 w-12 text-green-600" />
      <h2 className="mt-5 font-display text-2xl text-navy">Thank you for reaching out</h2>
      <p className="mt-2 max-w-sm text-sm text-navy/60">Your enquiry has been recorded. Our team will review it and get back to you.</p>
      <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>Send another enquiry</Button>
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-5" aria-label="Contact enquiry form">
      <div className="grid gap-5 sm:grid-cols-2">
        <div><Label htmlFor="contact-name">Full name *</Label><Input id="contact-name" name="name" required placeholder="Your name" /></div>
        <div><Label htmlFor="contact-phone">Phone / WhatsApp</Label><Input id="contact-phone" name="phone" placeholder="+234 800 000 0000" /></div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><Label htmlFor="contact-email">Email address *</Label><Input id="contact-email" name="email" type="email" required placeholder="you@example.com" /></div>
        <div><Label htmlFor="contact-subject">Enquiry type</Label><Select id="contact-subject" name="subject"><option>Product enquiry</option><option>Bulk / project quote</option><option>Delivery question</option><option>Other</option></Select></div>
      </div>
      <div><Label htmlFor="contact-message">Message *</Label><Textarea id="contact-message" name="message" required placeholder="Tell us how we can help" className="min-h-[150px]" /></div>
      {error && <p className="rounded-sm bg-red-50 p-3 text-xs text-red-800" role="alert">{error}</p>}
      <Button type="submit" disabled={loading} className="w-full sm:w-auto">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send Enquiry</Button>
      <p className="text-xs text-navy/45">We only use these details to respond to your enquiry.</p>
    </form>
  );
}
