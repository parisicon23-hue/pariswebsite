"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

type Consent = { analytics: boolean; marketing: boolean } | null;

export function AnalyticsScripts({ gaId, pixelId }: { gaId: string; pixelId: string }) {
  const [consent, setConsent] = useState<Consent>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("pbk-consent");
      setConsent(stored ? JSON.parse(stored) : null);
      setVisible(!stored);
    } catch {
      setVisible(true);
    }
  }, []);

  function decide(value: { analytics: boolean; marketing: boolean }) {
    try { localStorage.setItem("pbk-consent", JSON.stringify(value)); } catch { /* Use the preference for this visit. */ }
    setConsent(value);
    setVisible(false);
  }

  if (!gaId && !pixelId) return null;

  return (
    <>
      {consent?.analytics && gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga-config" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {consent?.marketing && pixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`}
        </Script>
      )}
      {visible && (
        <div className="fixed bottom-24 left-4 z-40 max-w-sm border border-navy/10 bg-white p-5 shadow-lift sm:left-6" role="dialog" aria-label="Cookie preferences">
          <button onClick={() => decide({ analytics: false, marketing: false })} className="absolute right-3 top-3 text-navy/40 hover:text-navy" aria-label="Reject optional cookies"><X className="h-4 w-4" /></button>
          <p className="font-display text-lg text-navy">Privacy preferences</p>
          <p className="mt-2 text-xs leading-relaxed text-navy/60">We use optional analytics and marketing cookies only with your consent. Essential functions always work.</p>
          <div className="mt-4 flex flex-wrap gap-2"><Button size="sm" onClick={() => decide({ analytics: true, marketing: true })}>Accept optional</Button><Button size="sm" variant="outline" onClick={() => decide({ analytics: false, marketing: false })}>Essential only</Button></div>
        </div>
      )}
    </>
  );
}
