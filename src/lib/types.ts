export type ProductImage = {
  id: number;
  url: string;
  thumbnail?: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
};

export type Variant = {
  id: number;
  name: string;
  sku: string;
  price_adjustment: string;
  effective_price: string;
  stock_quantity: number;
  attributes: Record<string, string>;
  image_url?: string | null;
  is_active: boolean;
};

export type Specification = { id: number; key: string; value: string };

export type Product = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category?: number | null;
  category_name?: string;
  category_slug?: string;
  brand?: number | null;
  brand_name?: string;
  short_description: string;
  description?: string;
  status?: string;
  availability: string;
  contact_for_price: boolean;
  price: string;
  compare_at_price: string | null;
  discount_percentage: number;
  stock_quantity: number;
  image_url: string | null;
  thumbnail_url?: string | null;
  images?: ProductImage[];
  variants?: Variant[];
  has_variants?: boolean;
  specifications?: Specification[];
  colours: string[];
  material?: string;
  dimensions?: string;
  finish?: string;
  video_url?: string;
  video_file_url?: string;
  track_inventory?: boolean;
  featured: boolean;
  new_arrival: boolean;
  is_available: boolean;
  created_at: string;
  seo_title?: string;
  seo_description?: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image_url?: string | null;
  icon?: string;
  parent?: number | null;
  children?: Category[];
  product_count?: number;
  sort_order?: number;
  is_active?: boolean;
  seo_title?: string;
  seo_description?: string;
};

export type Brand = { id: number; name: string; slug: string; description?: string };

export type Banner = {
  id: number;
  title: string;
  subtitle: string;
  eyebrow?: string;
  image_url?: string | null;
  cta_label?: string;
  cta_link?: string;
  placement: string;
};

export type Testimonial = {
  id: number;
  customer_name: string;
  location?: string;
  quote: string;
  rating: number;
  is_approved: boolean;
};

export type SiteSettings = {
  site_name: string;
  is_demo?: boolean;
  tagline: string;
  logo_url?: string | null;
  hero_image_url?: string | null;
  announcement: string;
  announcement_link?: string;
  hero_headline: string;
  hero_description: string;
  hero_primary_cta: string;
  hero_primary_link: string;
  hero_secondary_cta: string;
  hero_secondary_link?: string;
  whatsapp_number: string;
  phone: string;
  email: string;
  address: string;
  business_hours: string;
  google_maps_embed: string;
  instagram_url: string;
  facebook_url: string;
  tiktok_url: string;
  site_url: string;
  about_story: string;
  about_mission: string;
  delivery_policy: string;
  return_policy: string;
  privacy_policy: string;
  ga_measurement_id: string;
  meta_pixel_id: string;
  search_console_verification: string;
  seo_title: string;
  seo_description: string;
};

export type CheckoutPayload = {
  client_reference: string;
  customer_name?: string;
  phone?: string;
  email?: string;
  delivery_location?: string;
  notes?: string;
  items: { product_id: number; variant_id?: number | null; quantity: number; unit_price: string }[];
};

export type CheckoutResponse = {
  reference: string;
  message: string;
  whatsapp_url: string;
  estimated_total: string;
  duplicate: boolean;
  click_token: string;
  note: string;
};

export type FAQ = { id: number; question: string; answer: string };
export type Collection = {
  id: number;
  slug: string;
  name: string;
  description: string;
  image_url: string | null;
  products: number[];
  featured: boolean;
  seo_title: string;
  seo_description: string;
};
