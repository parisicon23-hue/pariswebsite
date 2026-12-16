export type AnalyticsEvent =
  | "product_viewed"
  | "product_searched"
  | "add_to_cart"
  | "remove_from_cart"
  | "checkout_initiated"
  | "whatsapp_clicked"
  | "quote_requested";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackEvent(event: AnalyticsEvent, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  if (window.gtag) window.gtag("event", event, params);
  if (window.fbq) window.fbq("trackCustom", event, params);
}
