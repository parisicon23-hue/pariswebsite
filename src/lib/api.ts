import type { Banner, Brand, Category, CheckoutPayload, CheckoutResponse, Product, SiteSettings, Testimonial } from "./types";
import type { Metadata } from "next";
import { cache } from "react";
import { demoBanners, demoBrands, demoCategories, demoProducts, demoSettings } from "./demo";
import { editorialCanonical, storefrontSocialImage } from "./seo";

const allowDemo = process.env.NODE_ENV === "development";
const BACKEND = process.env.BACKEND_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const isServer = typeof window === "undefined";

export function apiUrl(path: string) {
  // path always starts with /v1/...
  return isServer ? `${BACKEND}/api${path}` : `/api${path}`;
}

async function get<T>(path: string, fallback: T, revalidate = 60, timeout?: number): Promise<T> {
  try {
    const response = await fetch(apiUrl(path), {
      headers: { Accept: "application/json", ...(isServer && process.env.BACKEND_FORWARDED_PROTO ? { "X-Forwarded-Proto": process.env.BACKEND_FORWARDED_PROTO } : {}) },
      ...(isServer ? { next: { revalidate } } : { cache: "no-store" as const }),
      signal: timeout ? AbortSignal.timeout(timeout) : undefined,
    });
    if (!response.ok) return fallback;
    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

export const getSiteSettings = cache(() => get<SiteSettings>("/v1/site-settings/", allowDemo ? demoSettings : { ...demoSettings, is_demo: false, announcement: "", announcement_link: "", whatsapp_number: "", phone: "", email: "", address: "", site_url: "", business_hours: "", google_maps_embed: "", instagram_url: "", facebook_url: "", tiktok_url: "" }, 120, 8_000));
export const getCategories = () => get<Category[]>("/v1/catalog/categories/tree/", allowDemo ? demoCategories : [], 300);
export const getBrands = () => get<Brand[]>("/v1/catalog/public/brands/", allowDemo ? demoBrands : [], 300);
function asArray<T>(value: T[] | { results?: T[] }): T[] {
  return Array.isArray(value) ? value : value?.results || [];
}

export const getBanners = async (placement?: string) => {
  const all = asArray(await get<Banner[] | { results: Banner[] }>("/v1/content/banners/", allowDemo ? demoBanners : [], 300));
  return placement ? all.filter((banner) => banner.placement === placement) : all;
};
export const getTestimonials = async () => {
  const all = asArray(await get<Testimonial[] | { results: Testimonial[] }>("/v1/content/testimonials/", [], 300));
  return all.filter((item) => item.is_approved);
};

export type ProductQuery = Record<string, string | number | boolean | undefined>;

export async function getProducts(params: ProductQuery = {}): Promise<{ results: Product[]; count: number; total_pages: number; current_page: number }> {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) search.set(key, String(value));
  });
  const qs = search.toString();
  const fallback = allowDemo ? filterDemoProducts(params) : [];
  const data = await get<{ results: Product[]; count: number; total_pages: number; current_page: number }>(
    `/v1/catalog/products/${qs ? `?${qs}` : ""}`,
    { results: fallback, count: fallback.length, total_pages: 1, current_page: 1 },
    30,
  );
  return data;
}

function filterDemoProducts(params: ProductQuery) {
  let items = [...demoProducts];
  if (params.search) {
    const term = String(params.search).toLowerCase();
    items = items.filter((p) => `${p.name} ${p.brand_name} ${p.category_name}`.toLowerCase().includes(term));
  }
  if (params.category) items = items.filter((p) => String(params.category).split(",").includes(p.category_slug || ""));
  if (params.brand) items = items.filter((p) => String(params.brand).split(",").includes(p.brand_name?.toLowerCase().replaceAll(" ", "-") || ""));
  if (params.colour) items = items.filter((p) => p.colours.some((c) => String(params.colour).toLowerCase().split(",").some((colour) => c.toLowerCase().includes(colour))));
  if (params.available === true || params.available === "true") items = items.filter((p) => p.is_available);
  if (params.featured === true || params.featured === "true") items = items.filter((p) => p.featured);
  if (params.new_arrival === true || params.new_arrival === "true") items = items.filter((p) => p.new_arrival);
  if (params.min_price) items = items.filter((p) => Number(p.price) >= Number(params.min_price));
  if (params.max_price) items = items.filter((p) => Number(p.price) <= Number(params.max_price));
  switch (params.sort) {
    case "price_asc": items.sort((a, b) => Number(a.price) - Number(b.price)); break;
    case "price_desc": items.sort((a, b) => Number(b.price) - Number(a.price)); break;
    case "featured": items.sort((a, b) => Number(b.featured) - Number(a.featured)); break;
    default: break;
  }
  const page = Number(params.page || 1);
  const pageSize = Number(params.page_size || 12);
  return items.slice((page - 1) * pageSize, page * pageSize);
}

export async function getProduct(slug: string): Promise<Product | null> {
  const fallback = allowDemo ? demoProducts.find((p) => p.slug === slug) || null : null;
  return get<Product | null>(`/v1/catalog/products/${encodeURIComponent(slug)}/`, fallback, 30);
}

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
  if (!isServer) {
    const csrf = document.cookie.split("; ").find((row) => row.startsWith("csrftoken="))?.split("=")[1];
    if (csrf) headers["X-CSRFToken"] = decodeURIComponent(csrf);
  }
  const response = await fetch(apiUrl(path), {
    method: "POST",
    headers,
    credentials: "include",
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || data.detail || "Something went wrong. Please try again.") as Error & { data?: unknown; status?: number };
    error.data = data.details || data;
    error.status = response.status;
    throw error;
  }
  return data as T;
}

export const createCheckout = (payload: CheckoutPayload) => postJson<CheckoutResponse>("/v1/orders/checkout/", payload);
export const sendContactEnquiry = (payload: unknown) => postJson<{ detail: string }>("/v1/orders/contact/", payload);

export async function getAdminJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const csrf = isServer ? "" : document.cookie.split("; ").find((row) => row.startsWith("csrftoken="))?.split("=")[1] || "";
  const response = await fetch(apiUrl(path), {
    ...init,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(init.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(csrf ? { "X-CSRFToken": decodeURIComponent(csrf) } : {}),
      ...(init.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || data.detail || "Request failed") as Error & { data?: unknown; status?: number };
    error.data = data.details || data;
    error.status = response.status;
    throw error;
  }
  return data as T;
}

export const getFAQs = () => get<import("./types").FAQ[]>("/v1/content/faqs/public/", [], 60);
export const getCollections = async () => asArray(await get<import("./types").Collection[] | { results: import("./types").Collection[] }>("/v1/catalog/collections/?page_size=48", [], 60));
export const getCollection = (slug: string) => get<import("./types").Collection | null>(`/v1/catalog/collections/${encodeURIComponent(slug)}/`, null, 60);

export async function getPageMetadata(path: string, defaults: Metadata): Promise<Metadata> {
  const [settings, data] = await Promise.all([
    getSiteSettings(),
    get<{ results: { title: string; description: string; canonical: string; og_image?: string; robots: string }[] }>(
      `/v1/content/seo/?page_path=${encodeURIComponent(path)}`, { results: [] }, 60,
    ),
  ]);
  const entry = data.results[0];
  const title = entry?.title || defaults.title || settings.site_name;
  const description = entry?.description || defaults.description || settings.seo_description || settings.hero_description;
  const defaultCanonical = defaults.alternates?.canonical || path;
  const canonical = defaultCanonical === path ? editorialCanonical(entry?.canonical) || path : defaultCanonical;
  const socialUrl = typeof canonical === "string" || canonical instanceof URL ? canonical : canonical.url;
  const socialTitle = typeof title === "string" ? title : settings.site_name;
  const images = entry?.og_image
    ? [{ url: entry.og_image, alt: socialTitle }]
    : defaults.openGraph?.images || [{ url: settings.hero_image_url || storefrontSocialImage, alt: settings.site_name }];
  return {
    ...defaults,
    title,
    description,
    alternates: { ...defaults.alternates, canonical },
    robots: settings.is_demo ? { index: false, follow: false } : defaults.robots || entry?.robots || undefined,
    openGraph: { type: "website", siteName: settings.site_name, locale: "en_NG", title: socialTitle, description, url: socialUrl, images },
    twitter: { card: "summary_large_image", ...defaults.twitter, title: socialTitle, description, images },
  };
}
