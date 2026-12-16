import type { Banner, Brand, Category, Product, SiteSettings, Testimonial } from "./types";

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

export const demoSettings: SiteSettings = {
  is_demo: true,
  site_name: "Paris Bathroom & Kitchen Solutions",
  tagline: "Transforming Spaces. Elevating Living.",
  logo_url: "/brand-logo.png",
  announcement: "Complimentary delivery consultation on selected bathroom and kitchen collections.",
  announcement_link: "/shop",
  hero_headline: "Elevate Your Home With Timeless Luxury.",
  hero_description:
    "Discover premium bathroom fittings, kitchen accessories and sanitary ware designed to bring elegance, comfort and functionality into your everyday spaces.",
  hero_primary_cta: "Shop Collection",
  hero_primary_link: "/shop",
  hero_secondary_cta: "Chat With Us",
  hero_image_url: "/images/bathroom-editorial.webp",
  whatsapp_number: "2348000000000",
  phone: "+234 800 000 0000",
  email: "hello@parisbathandkitchen.example",
  address: "Lagos, Nigeria — demonstration address, replace with verified business address.",
  business_hours: "Monday–Saturday, 9:00 AM – 6:00 PM (placeholder)",
  google_maps_embed: "https://www.google.com/maps?q=Lagos,Nigeria&output=embed",
  instagram_url: "https://instagram.com",
  facebook_url: "https://facebook.com",
  tiktok_url: "https://tiktok.com",
  site_url: "http://localhost:3000",
  about_story:
    "Paris Bathroom & Kitchen Solutions provides bathroom fittings, kitchen accessories and sanitary ware designed to enhance modern living spaces. We help homeowners, contractors, interior designers and property developers discover products that combine functionality, comfort and contemporary style.",
  about_mission:
    "To make elegant, functional bathroom and kitchen products accessible to Nigerian customers through a simple, transparent enquiry experience.",
  delivery_policy: "Delivery fees and timelines are confirmed by our sales team before payment.",
  return_policy: "Return requests are reviewed by our team. Please contact us with your order reference.",
  privacy_policy: "We collect only the information needed to respond to your enquiry and fulfil your order.",
  ga_measurement_id: "",
  meta_pixel_id: "",
  search_console_verification: "",
  seo_title: "Paris Bathroom & Kitchen Solutions | Premium Bathroom & Kitchen Products in Nigeria",
  seo_description: "Shop premium bathroom fittings, kitchen accessories and sanitary ware in Lagos and across Nigeria.",
};

export const demoCategories: Category[] = [
  ["Bathroom Accessories", "bathroom-accessories", "photo-1620626011761-996317b8d101"],
  ["Kitchen Accessories", "kitchen-accessories", "photo-1556911220-bff31c812dba"],
  ["Water Closets", "water-closets", "photo-1584622650111-993a426fbf0a"],
  ["Wash Hand Basins", "wash-hand-basins", "photo-1620626011761-996317b8d101"],
  ["Bathroom Vanity Cabinets", "bathroom-vanity-cabinets", "photo-1600566753190-17f0baa2a6c3"],
  ["Faucets and Taps", "faucets-and-taps", "photo-1552321554-5fefe8c9ef14"],
  ["Shower Systems", "shower-systems", "photo-1584622781564-1e987f1ce40a"],
  ["Bathtubs", "bathtubs", "photo-1631679706909-1844bbd07221"],
  ["Kitchen Sinks", "kitchen-sinks", "photo-1600585154340-be6161a56a0c"],
  ["Water Heaters", "water-heaters", "photo-1558036117-15d82a90b9b1"],
  ["Mirrors and LED Mirrors", "mirrors-and-led-mirrors", "photo-1618221195710-dd6b41faaea6"],
  ["Spa and Wellness Equipment", "spa-and-wellness-equipment", "photo-1544161515-4ab6ce6db874"],
].map(([name, slug, photo], index) => ({
  id: index + 1,
  name: name as string,
  slug: slug as string,
  description: `Explore our ${name} selection.`,
  image_url: img(photo as string),
  product_count: 6 + index,
  sort_order: index,
  is_active: true,
}));

export const demoBrands: Brand[] = ["Paris Signature", "Aqua Luxe", "Ceramica", "Lumi", "Thermoflow"].map((name, i) => ({
  id: i + 1,
  name,
  slug: name.toLowerCase().replace(/ /g, "-"),
}));

const rawProducts: Array<[string, string, string, number, number | null, string, string]> = [
  ["Luxury Bathroom Vanity Cabinet", "bathroom-vanity-cabinets", "Paris Signature", 250000, 320000, "photo-1600566753190-17f0baa2a6c3", "White and Gold"],
  ["Modern Kitchen Faucet", "faucets-and-taps", "Paris Signature", 35000, 45000, "photo-1552321554-5fefe8c9ef14", "Brushed Gold"],
  ["Freestanding Bathtub", "bathtubs", "Aqua Luxe", 680000, null, "photo-1631679706909-1844bbd07221", "Ivory"],
  ["Wall Hung Water Closet", "water-closets", "Ceramica", 185000, 220000, "photo-1584622650111-993a426fbf0a", "Gloss White"],
  ["Pedestal Wash Hand Basin", "wash-hand-basins", "Ceramica", 95000, null, "photo-1620626011761-996317b8d101", "White"],
  ["Rainfall Shower System", "shower-systems", "Aqua Luxe", 145000, 175000, "photo-1584622781564-1e987f1ce40a", "Chrome"],
  ["Double Bowl Kitchen Sink", "kitchen-sinks", "Paris Signature", 120000, null, "photo-1600585154340-be6161a56a0c", "Stainless Steel"],
  ["LED Illuminated Mirror", "mirrors-and-led-mirrors", "Lumi", 155000, 190000, "photo-1618221195710-dd6b41faaea6", "Daylight"],
  ["Electric Water Heater 50L", "water-heaters", "Thermoflow", 240000, null, "photo-1558036117-15d82a90b9b1", "White"],
  ["Bathroom Towel Rail", "bathroom-accessories", "Paris Signature", 28000, 36000, "photo-1620626011761-996317b8d101", "Matte Black"],
  ["Kitchen Cabinet Pull Handles", "kitchen-accessories", "Paris Signature", 12000, null, "photo-1556911220-bff31c812dba", "Gold"],
  ["Corner Jetted Bath", "spa-and-wellness-equipment", "Aqua Luxe", 890000, null, "photo-1544161515-4ab6ce6db874", "White"],
];

export const demoProducts: Product[] = rawProducts.map(([name, categorySlug, brand, price, compare, photo, colour], index) => ({
  id: index + 1,
  name,
  slug: name.toLowerCase().replace(/ /g, "-"),
  sku: `PBK-${String(index + 1).padStart(3, "0")}`,
  category_name: demoCategories.find((c) => c.slug === categorySlug)?.name,
  category_slug: categorySlug,
  brand_name: brand,
  short_description: `Premium ${name.toLowerCase()} for elegant Nigerian homes and projects.`,
  description: `The ${name} combines refined design with everyday practicality. Finished in ${colour.toLowerCase()}, it is suited to contemporary bathrooms and kitchens. Availability, delivery and final pricing are confirmed by our sales team.`,
  status: "published",
  availability: index === 4 ? "out_of_stock" : "in_stock",
  contact_for_price: false,
  price: String(price),
  compare_at_price: compare ? String(compare) : null,
  discount_percentage: compare ? Math.round(((compare - price) / compare) * 100) : 0,
  stock_quantity: 3 + index * 2,
  image_url: img(photo),
  images: [
    { id: index * 3 + 1, url: img(photo), alt_text: `${name} — front view`, sort_order: 0, is_primary: true },
    { id: index * 3 + 2, url: img(photo), alt_text: `${name} — detail view`, sort_order: 1, is_primary: false },
  ],
  variants: [
    { id: index * 2 + 1, name: colour, sku: `PBK-${index + 1}-VAR`, price_adjustment: "0", effective_price: String(price), stock_quantity: 5, attributes: {}, is_active: true },
  ],
  specifications: [
    { id: index * 4 + 1, key: "Material", value: "Premium grade materials" },
    { id: index * 4 + 2, key: "Finish", value: colour },
    { id: index * 4 + 3, key: "Dimensions", value: "600 × 450 × 180 mm" },
  ],
  colours: [colour],
  material: "Premium grade materials",
  dimensions: "600 × 450 × 180 mm",
  finish: colour,
  featured: index < 8,
  new_arrival: index % 3 === 0,
  is_available: index !== 4,
  created_at: new Date(Date.UTC(2026, 10, 20 - index)).toISOString(),
}));

export const demoBanners: Banner[] = [
  { id: 1, title: "Upgrade Your Bathroom", subtitle: "Discover vanities, basins and fittings designed for modern living.", image_url: img("photo-1620626011761-996317b8d101"), placement: "promo", cta_label: "Shop Bathroom", cta_link: "/shop?category=bathroom-vanity-cabinets" },
  { id: 2, title: "Discover Modern Kitchen Essentials", subtitle: "Sinks, faucets and accessories that make every kitchen work beautifully.", image_url: img("photo-1556911220-bff31c812dba"), placement: "promo", cta_label: "Shop Kitchen", cta_link: "/shop?category=kitchen-sinks" },
  { id: 3, title: "Luxury Living Starts Here", subtitle: "Curated collections for homes that value comfort and detail.", image_url: img("photo-1618221195710-dd6b41faaea6"), placement: "collection", cta_label: "View Collection", cta_link: "/shop" },
  { id: 4, title: "Special Offers for Contractors and Developers", subtitle: "Request a tailored quote for bulk purchases and projects.", image_url: img("photo-1487958449943-2429e8be8625"), placement: "b2b", cta_label: "Request a Quote", cta_link: "#bulk-orders" },
];

export const demoTestimonials: Testimonial[] = [
  { id: 1, customer_name: "Adebayo O.", location: "Lagos", quote: "The vanity cabinet transformed our guest bathroom. The finish is beautiful and the team answered every question.", rating: 5, is_approved: true },
  { id: 2, customer_name: "Ngozi E.", location: "Abuja", quote: "Our kitchen faucet and sink arrived well packaged. The WhatsApp ordering process was straightforward.", rating: 5, is_approved: true },
  { id: 3, customer_name: "Chinedu M.", location: "Port Harcourt", quote: "We requested a bulk quote for a property project and received a clear, helpful response.", rating: 5, is_approved: true },
];
