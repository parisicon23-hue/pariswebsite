import { ContentRecords } from "@/components/admin/content-records";

export default function EditorialPage() {
  return (
    <div>
      <h1 className="mb-6 font-display text-3xl text-navy">FAQs and search metadata</h1>
      <div className="grid gap-6 xl:grid-cols-2">
        <ContentRecords endpoint="/v1/content/faqs/" title="Frequently asked questions" labelKey="question" fields={[
          { name: "question", label: "Question", required: true },
          { name: "answer", label: "Answer", type: "textarea", required: true },
          { name: "sort_order", label: "Display order", type: "number", initial: "0" },
          { name: "is_active", label: "Visible", type: "checkbox", initial: true },
        ]} />
        <ContentRecords endpoint="/v1/content/seo/" title="Search metadata" labelKey="page_path" fields={[
          { name: "page_path", label: "Page path, e.g. /about", required: true },
          { name: "title", label: "Page title", required: true },
          { name: "description", label: "Description", type: "textarea" },
          { name: "og_image", label: "Social preview image", type: "file" },
          { name: "canonical", label: "Canonical URL" },
          { name: "robots", label: "Robots directives", initial: "index, follow" },
        ]} />
      </div>
    </div>
  );
}
