import { ContentRecords } from "@/components/admin/content-records";

export default function AdminBannersPage() {
  return (
    <div>
      <h1 className="mb-6 font-display text-3xl text-navy">Banners and testimonials</h1>
      <div className="grid gap-6 xl:grid-cols-2">
        <ContentRecords endpoint="/v1/content/banners/" title="Banners" labelKey="title" fields={[
          { name: "title", label: "Title", required: true },
          { name: "eyebrow", label: "Short label" },
          { name: "subtitle", label: "Subtitle", type: "textarea" },
          { name: "placement", label: "Placement", type: "select", initial: "promo", required: true, options: [
            { id: "promo", name: "Promotional" }, { id: "collection", name: "Collection" }, { id: "b2b", name: "Bulk orders" },
          ] },
          { name: "image", label: "Banner image", type: "file" },
          { name: "cta_label", label: "Button label" },
          { name: "cta_link", label: "Button link" },
          { name: "sort_order", label: "Display order", type: "number", initial: "0" },
          { name: "is_active", label: "Visible", type: "checkbox", initial: true },
        ]} />
        <ContentRecords endpoint="/v1/content/testimonials/" title="Testimonials" labelKey="customer_name" fields={[
          { name: "customer_name", label: "Customer name", required: true },
          { name: "location", label: "Location" },
          { name: "quote", label: "Customer quote", type: "textarea", required: true },
          { name: "rating", label: "Rating", type: "select", initial: "5", required: true, options: [1, 2, 3, 4, 5].map((id) => ({ id, name: `${id} / 5` })) },
          { name: "is_approved", label: "Approved for public display", type: "checkbox" },
          { name: "is_featured", label: "Featured", type: "checkbox" },
        ]} />
      </div>
    </div>
  );
}
