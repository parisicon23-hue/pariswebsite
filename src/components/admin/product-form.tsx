"use client";

import { useEffect, useState } from "react";
import Image from "@/components/ui/image";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { getAdminJson } from "@/lib/api";
import type { Brand, Category, Product } from "@/lib/types";

type Props = { id?: number };
type ImageRow = NonNullable<Product["images"]>[number];
type VariantRow = { id: number; name: string; sku: string; price_adjustment: string; stock_quantity: number };
type Specification = { id: number; key: string; value: string };
const blankVariant = { name: "", sku: "", price_adjustment: "0", stock_quantity: "0" };

const productFieldLabels: Record<string, string> = {
  name: "Product name",
  sku: "SKU",
  compare_at_price: "Previous / compare price",
  seo_title: "Meta title",
  seo_description: "Meta description",
  video_url: "Video URL",
};

function productSaveError(error: unknown) {
  if (!(error instanceof Error)) return "Could not save product";
  const { data, status } = error as Error & { data?: unknown; status?: number };
  if (status !== 400 || !data || typeof data !== "object" || Array.isArray(data)) return error.message;

  const messages = Object.entries(data).flatMap(([field, errors]) => {
    if (!Array.isArray(errors)) return [];
    const label = productFieldLabels[field] || field.replaceAll("_", " ");
    return errors.filter((item): item is string => typeof item === "string")
      .map((item) => field === "non_field_errors" ? item : `${label}: ${item}`);
  });
  return messages.join("\n") || error.message;
}


const empty = {
  name: "", sku: "", category: "", brand: "", short_description: "", description: "",
  price: "0", compare_at_price: "", status: "draft", availability: "in_stock", stock_quantity: "0",
  colours: "", finish: "", material: "", dimensions: "", contact_for_price: false,
  featured: false, new_arrival: false, track_inventory: true, video_url: "", seo_title: "", seo_description: "",
};

export function ProductForm({ id }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<Record<string, string | boolean>>({ ...empty });
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [images, setImages] = useState<ImageRow[]>([]);
  const [files, setFiles] = useState<FileList | null>(null);
  const [video, setVideo] = useState<File>();
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [specs, setSpecs] = useState<Specification[]>([]);
  const [spec, setSpec] = useState({ key: "", value: "" });
  const [newVariant, setNewVariant] = useState(blankVariant);
  const [editingVariant, setEditingVariant] = useState<number>();
  const [savedId, setSavedId] = useState(id);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([
      getAdminJson<{ results: Category[] }>("/v1/catalog/categories/?page_size=48"),
      getAdminJson<{ results: Brand[] }>("/v1/catalog/brands/?page_size=48"),
    ]).then(([cats, brs]) => { setCategories(cats.results); setBrands(brs.results); }).catch(() => undefined);
    if (id) {
      setLoading(true);
      Promise.all([
        getAdminJson<Product>(`/v1/catalog/products/${id}/`),
        getAdminJson<ImageRow[]>(`/v1/catalog/product-images/?product=${id}`),
        getAdminJson<VariantRow[]>(`/v1/catalog/variants/?product=${id}`),
      ]).then(([p, imgs, vars]) => {
        setProduct(p);
        setImages(imgs);
        setVariants(vars);
        setSpecs(p.specifications || []);
        setForm({
          name: p.name, sku: p.sku, category: p.category ? String(p.category) : "", brand: p.brand ? String(p.brand) : "",
          short_description: p.short_description || "", description: p.description || "", price: p.price,
          compare_at_price: p.compare_at_price || "", status: p.status || "draft", availability: p.availability,
          stock_quantity: String(p.stock_quantity), colours: (p.colours || []).join(", "), finish: p.finish || "",
          material: p.material || "", dimensions: p.dimensions || "", contact_for_price: p.contact_for_price,
          track_inventory: p.track_inventory ?? true, featured: p.featured, new_arrival: p.new_arrival, video_url: p.video_url || "",
          seo_title: p.seo_title || "", seo_description: p.seo_description || "",
        });
      }).catch((err) => setMessage(err.message)).finally(() => setLoading(false));
    }
  }, [id]);

  const set = (key: string, value: string | boolean) => setForm((state) => ({ ...state, [key]: value }));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const payload = {
        ...form,
        category: form.category || null,
        brand: form.brand || null,
        price: form.contact_for_price && form.price === "" ? "0" : String(form.price),
        compare_at_price: form.compare_at_price || null,
        stock_quantity: Number(form.stock_quantity),
        colours: String(form.colours).split(",").map((c) => c.trim()).filter(Boolean),
      };
      const saved = await getAdminJson<Product>(
        savedId ? `/v1/catalog/products/${savedId}/` : "/v1/catalog/products/",
        { method: savedId ? "PATCH" : "POST", body: JSON.stringify(payload) },
      );
      setSavedId(saved.id);
      setProduct(saved);
      if (files?.length) {
        const body = new FormData();
        body.append("product", String(saved.id));
        Array.from(files).forEach((file) => body.append("image", file));
        const added = await getAdminJson<ImageRow[]>("/v1/catalog/product-images/upload-many/", { method: "POST", body });
        setImages((current) => [...current, ...added]);
        setFiles(null);
      }
      if (video) {
        const body = new FormData();
        body.append("video", video);
        await getAdminJson(`/v1/catalog/products/${saved.id}/`, { method: "PATCH", body });
        setVideo(undefined);
      }
      setMessage("Product saved successfully.");
      if (!id) router.push(`/admin/products/${saved.id}`);
      else router.refresh();
    } catch (err) {
      setMessage(productSaveError(err));
    } finally {
      setSaving(false);
    }
  }

  async function addVariant() {
    if (!id) return;
    try {
      await getAdminJson(editingVariant ? `/v1/catalog/variants/${editingVariant}/` : "/v1/catalog/variants/", {
        method: editingVariant ? "PATCH" : "POST",
        body: JSON.stringify({ ...newVariant, product: id, price_adjustment: Number(newVariant.price_adjustment), stock_quantity: Number(newVariant.stock_quantity) }),
      });
      const vars = await getAdminJson<VariantRow[]>(`/v1/catalog/variants/?product=${id}`);
      setVariants(vars);
      setNewVariant(blankVariant);
      setEditingVariant(undefined);
    } catch (err) { setMessage((err as Error).message); }
  }

  async function deleteVariant(variantId: number) {
    try {
      await getAdminJson(`/v1/catalog/variants/${variantId}/`, { method: "DELETE" });
      setVariants((state) => state.filter((variant) => variant.id !== variantId));
    } catch (err) { setMessage((err as Error).message); }
  }

  async function deleteImage(imageId: number) {
    try {
      await getAdminJson(`/v1/catalog/product-images/${imageId}/`, { method: "DELETE" });
      setImages((state) => state.filter((image) => image.id !== imageId));
    } catch (err) { setMessage((err as Error).message); }
  }

  async function moveImage(index: number, offset: number) {
    const reordered = [...images];
    [reordered[index], reordered[index + offset]] = [reordered[index + offset], reordered[index]];
    try {
      setImages(await getAdminJson<ImageRow[]>("/v1/catalog/product-images/reorder/", {
        method: "POST", body: JSON.stringify({ product: id, ids: reordered.map((image) => image.id) }),
      }));
    } catch (err) { setMessage((err as Error).message); }
  }

  async function saveSpecification(remove?: number) {
    try {
      if (remove) {
        await getAdminJson(`/v1/catalog/specifications/${remove}/`, { method: "DELETE" });
        setSpecs((existing) => existing.filter((item) => item.id !== remove));
      } else {
        const created = await getAdminJson<Specification>("/v1/catalog/specifications/", {
          method: "POST", body: JSON.stringify({ product: id, ...spec }),
        });
        setSpecs((existing) => [...existing, created]);
        setSpec({ key: "", value: "" });
      }
    } catch (err) { setMessage((err as Error).message); }
  }

  if (loading) return <div className="skeleton h-96 w-full" />;

  return (
    <form onSubmit={save} className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="border border-navy/10 bg-white p-6">
            <h2 className="font-display text-xl text-navy">Product information</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2"><Label htmlFor="p-name">Product name *</Label><Input id="p-name" required maxLength={200} value={String(form.name)} onChange={(e) => set("name", e.target.value)} /></div>
              <div><Label htmlFor="p-sku">SKU *</Label><Input id="p-sku" required maxLength={80} value={String(form.sku)} onChange={(e) => set("sku", e.target.value)} /></div>
              <div><Label htmlFor="p-category">Category</Label><Select id="p-category" value={String(form.category)} onChange={(e) => set("category", e.target.value)}><option value="">— Select —</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</Select></div>
              <div><Label htmlFor="p-brand">Brand</Label><Select id="p-brand" value={String(form.brand)} onChange={(e) => set("brand", e.target.value)}><option value="">— Select —</option>{brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}</Select></div>
              <div><Label htmlFor="p-finish">Finish</Label><Input id="p-finish" value={String(form.finish)} onChange={(e) => set("finish", e.target.value)} /></div>
              <div className="sm:col-span-2"><Label htmlFor="p-short">Short description</Label><Textarea id="p-short" maxLength={300} value={String(form.short_description)} onChange={(e) => set("short_description", e.target.value)} /></div>
              <div className="sm:col-span-2"><Label htmlFor="p-desc">Full description</Label><Textarea id="p-desc" value={String(form.description)} onChange={(e) => set("description", e.target.value)} className="min-h-40" /></div>
              <div><Label htmlFor="p-colours">Colours (comma separated)</Label><Input id="p-colours" value={String(form.colours)} onChange={(e) => set("colours", e.target.value)} placeholder="White and Gold, Matte Black" /></div>
              <div><Label htmlFor="p-material">Material</Label><Input id="p-material" value={String(form.material)} onChange={(e) => set("material", e.target.value)} /></div>
              <div><Label htmlFor="p-dimensions">Dimensions</Label><Input id="p-dimensions" value={String(form.dimensions)} onChange={(e) => set("dimensions", e.target.value)} /></div>
              <div><Label htmlFor="p-video">Video URL</Label><Input id="p-video" value={String(form.video_url)} onChange={(e) => set("video_url", e.target.value)} /></div>
              <div><Label htmlFor="p-upload-video">Upload video</Label><Input id="p-upload-video" type="file" accept=".mp4,.webm" onChange={(e) => setVideo(e.target.files?.[0])} /></div>
            </div>
          </section>

          <section className="border border-navy/10 bg-white p-6">
            <h2 className="font-display text-xl text-navy">Images</h2>
            <p className="mt-1 text-xs text-navy/50">JPEG, PNG, WebP or AVIF up to 10 MB. Images are converted to WebP and thumbnails are generated automatically.</p>
            <label className="mt-5 flex cursor-pointer items-center gap-3 border border-dashed border-navy/20 bg-ivory/40 p-5 text-sm text-navy/60 hover:border-gold">
              <ImagePlus className="h-5 w-5 text-gold-dark" />Choose product images
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => setFiles(e.target.files)} />
            </label>
            {files && <p className="mt-2 text-xs text-navy/50">{files.length} file(s) selected</p>}
            {images.length > 0 && (
              <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {images.map((image, index) => (
                  <div key={image.id} className="relative aspect-square overflow-hidden border border-navy/10">
                    <Image src={image.url} alt={image.alt_text} fill sizes="120px" className="object-cover" />
                    {image.is_primary && <span className="absolute left-1 top-1 bg-gold px-1.5 py-0.5 text-[9px] font-bold text-navy">PRIMARY</span>}
                    <button type="button" aria-label="Delete image" onClick={() => deleteImage(image.id)} className="absolute right-1 top-1 bg-white p-1 text-red-700"><Trash2 className="h-3.5 w-3.5" /></button>
                    <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 bg-white/90 p-1">
                      <button type="button" aria-label="Move image earlier" disabled={index === 0} onClick={() => moveImage(index, -1)} className="disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                      <button type="button" aria-label="Move image later" disabled={index === images.length - 1} onClick={() => moveImage(index, 1)} className="disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="border border-navy/10 bg-white p-6">
            <div className="flex items-center justify-between"><h2 className="font-display text-xl text-navy">Variants</h2>{!id && <span className="text-xs text-navy/45">Save the product first to add variants.</span>}</div>
            {id && (
              <>
                <div className="mt-5 space-y-2">
                  {variants.map((variant) => (
                    <div key={variant.id} className="flex items-center justify-between border border-navy/10 px-4 py-3 text-sm">
                      <span className="font-semibold text-navy">{variant.name}</span>
                      <span className="text-navy/50">{variant.sku} · +₦{Number(variant.price_adjustment).toLocaleString("en-NG")} · {variant.stock_quantity} in stock</span>
                      <button type="button" onClick={() => { setEditingVariant(variant.id); setNewVariant({ ...variant, stock_quantity: String(variant.stock_quantity) }); }}>Edit</button>
                      <button type="button" onClick={() => deleteVariant(variant.id)} aria-label="Delete variant" className="text-red-700"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  ))}
                  {variants.length === 0 && <p className="text-sm text-navy/45">No variants yet.</p>}
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Input value={newVariant.name} onChange={(e) => setNewVariant({ ...newVariant, name: e.target.value })} placeholder="Variant name" />
                  <Input value={newVariant.sku} onChange={(e) => setNewVariant({ ...newVariant, sku: e.target.value })} placeholder="SKU" />
                  <Input value={newVariant.price_adjustment} onChange={(e) => setNewVariant({ ...newVariant, price_adjustment: e.target.value })} placeholder="Price adjustment" />
                  <Input aria-label="Variant stock quantity" type="number" min="0" value={newVariant.stock_quantity} onChange={(e) => setNewVariant({ ...newVariant, stock_quantity: e.target.value })} />
                  <Button type="button" variant="outline" onClick={addVariant} disabled={!newVariant.name.trim()}><Plus className="h-4 w-4" />{editingVariant ? "Save variant" : "Add variant"}</Button>
                </div>
              </>
            )}
          </section>
          {id && <section className="border border-navy/10 bg-white p-6">
            <h2 className="font-display text-xl text-navy">Specifications</h2>
            <ul className="my-4 space-y-2">{specs.map((item) => <li key={item.id} className="flex justify-between gap-3 text-sm"><span>{item.key} · {item.value}</span><button type="button" aria-label={`Delete ${item.key}`} onClick={() => saveSpecification(item.id)}><Trash2 className="h-4 w-4" /></button></li>)}</ul>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input aria-label="Specification name" placeholder="Specification name" value={spec.key} onChange={(event) => setSpec({ ...spec, key: event.target.value })} />
              <Input aria-label="Specification value" placeholder="Value" value={spec.value} onChange={(event) => setSpec({ ...spec, value: event.target.value })} />
              <Button type="button" variant="outline" disabled={!spec.key.trim() || !spec.value.trim()} onClick={() => saveSpecification()}>Add specification</Button>
            </div>
          </section>}
        </div>

        <div className="space-y-6">
          <section className="border border-navy/10 bg-white p-6">
            <h2 className="font-display text-xl text-navy">Pricing &amp; stock</h2>
            <div className="mt-5 space-y-5">
              <div><Label htmlFor="p-price">Price (₦){!form.contact_for_price && " *"}</Label><Input id="p-price" type="number" min="0" step="0.01" required={!form.contact_for_price} value={String(form.price)} onChange={(e) => set("price", e.target.value)} /></div>
              <div><Label htmlFor="p-compare">Previous / compare price (₦)</Label><Input id="p-compare" type="number" min="0" step="0.01" value={String(form.compare_at_price)} onChange={(e) => set("compare_at_price", e.target.value)} /></div>
              <div><Label htmlFor="p-stock">Stock quantity</Label><Input id="p-stock" type="number" min="0" value={String(form.stock_quantity)} onChange={(e) => set("stock_quantity", e.target.value)} /></div>
              <div><Label htmlFor="p-status">Status</Label><Select id="p-status" value={String(form.status)} onChange={(e) => set("status", e.target.value)}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></Select></div>
              <div><Label htmlFor="p-availability">Availability</Label><Select id="p-availability" value={String(form.availability)} onChange={(e) => set("availability", e.target.value)}><option value="in_stock">In stock</option><option value="out_of_stock">Out of stock</option><option value="preorder">Available on pre-order</option></Select></div>
              {[
                ["track_inventory", "Track inventory"], ["contact_for_price", "Contact for Price"], ["featured", "Featured product"], ["new_arrival", "New arrival"],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-3 text-sm text-navy/70">
                  <input type="checkbox" checked={Boolean(form[key])} onChange={(e) => set(key, e.target.checked)} className="h-4 w-4 accent-gold" />{label}
                </label>
              ))}
            </div>
          </section>

          <section className="border border-navy/10 bg-white p-6">
            <h2 className="font-display text-xl text-navy">SEO</h2>
            <div className="mt-5 space-y-4"><div><Label htmlFor="p-seo-title">Meta title</Label><Input id="p-seo-title" maxLength={160} value={String(form.seo_title)} onChange={(e) => set("seo_title", e.target.value)} /></div><div><Label htmlFor="p-seo-desc">Meta description</Label><Textarea id="p-seo-desc" maxLength={300} value={String(form.seo_description)} onChange={(e) => set("seo_description", e.target.value)} /></div></div>
          </section>

          {message && <p className={`whitespace-pre-line rounded-sm p-3 text-sm ${message.includes("success") ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`} role="status">{message}</p>}
          <Button type="submit" className="w-full" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saving ? "Saving…" : id ? "Save changes" : "Create product"}</Button>
          {product && <p className="text-center text-xs text-navy/40">Product ID {product.id} · slug /product/{product.slug}</p>}
        </div>
      </div>
    </form>
  );
}
