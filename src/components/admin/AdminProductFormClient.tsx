"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2, Upload } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AdminButton, AdminToast } from "@/components/admin/ui";

interface VariantRow {
  size: string;
  color: string;
  stock: number;
}

export interface ProductFormInitial {
  id?: string;
  name: string;
  slug: string;
  category: string;
  gender: string;
  price_inr: number;
  mrp_inr?: number | null;
  fit_note: string;
  fabric: string;
  is_published: boolean;
}

export function AdminProductFormClient({ initial }: { initial?: ProductFormInitial }) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? "Shirts");
  const [gender, setGender] = useState(initial?.gender ?? "Unisex");
  const [price, setPrice] = useState(String(initial?.price_inr ?? 1999));
  const [mrp, setMrp] = useState(String(initial?.mrp_inr ?? 2499));
  const [fitNote, setFitNote] = useState(initial?.fit_note ?? "Relaxed everyday fit");
  const [fabric, setFabric] = useState(initial?.fabric ?? "100% Combed Cotton");
  const [published, setPublished] = useState(initial?.is_published ?? true);
  const [variants, setVariants] = useState<VariantRow[]>([
    { size: "M", color: "Off-White", stock: 15 },
    { size: "L", color: "Off-White", stock: 15 },
  ]);
  const [images, setImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const supabase = createBrowserSupabaseClient();
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const path = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
      const { data, error } = await supabase.storage.from("product-images").upload(path, file);
      if (!error && data) {
        const { data: pub } = supabase.storage.from("product-images").getPublicUrl(data.path);
        uploaded.push(pub.publicUrl);
      }
    }
    if (uploaded.length > 0) {
      setImages((prev) => [...prev, ...uploaded]);
      showToast(`${uploaded.length} image(s) uploaded.`);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || Number(price) <= 0) {
      showToast("Enter a valid product name and price.");
      return;
    }
    setSaving(true);
    const supabase = createBrowserSupabaseClient();
    const slug = initial?.slug || name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const payload = {
      name: name.trim(),
      slug,
      category,
      gender,
      price_inr: Number(price),
      mrp_inr: mrp ? Number(mrp) : null,
      fit_note: fitNote.trim(),
      fabric: fabric.trim(),
      is_published: published,
    };

    if (initial?.id) {
      await supabase.from("products").update(payload).eq("id", initial.id);
      showToast("Product updated.");
    } else {
      const { data: inserted } = await supabase.from("products").insert(payload).select("id").single();
      if (inserted) {
        await supabase.from("product_variants").insert(
          variants.map((v) => ({ product_id: inserted.id, size: v.size, color: v.color, stock: v.stock }))
        );
      }
      showToast("Product created.");
    }
    setSaving(false);
    router.push("/admin/products");
    router.refresh();
  };

  const discountPct =
    Number(mrp) > Number(price)
      ? Math.round(((Number(mrp) - Number(price)) / Number(mrp)) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5568]">
        <ArrowLeft className="h-4 w-4" /> Back to Products
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6 rounded-2xl border border-[#E4DDD0] bg-white p-6 text-[#14213D]">
          <h1 className="font-display text-3xl font-medium">
            {initial?.id ? "Edit Product" : "New Product"}
          </h1>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">Product Name</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#E4DDD0] px-3.5 py-2.5 text-sm" />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2.5 text-sm">
                {["T-Shirts", "Polos", "Shirts", "Hoodies", "Sweatshirts", "Pants", "Joggers"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2.5 text-sm">
                {["Men", "Women", "Unisex"].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">Price (₹)</label>
              <input type="number" required value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#E4DDD0] px-3.5 py-2.5 text-sm" />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">Compare-at MRP (₹)</label>
              <input type="number" value={mrp} onChange={(e) => setMrp(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#E4DDD0] px-3.5 py-2.5 text-sm" />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">Fit Note</label>
              <input type="text" value={fitNote} onChange={(e) => setFitNote(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#E4DDD0] px-3.5 py-2.5 text-sm" />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">Fabric &amp; Care</label>
              <input type="text" value={fabric} onChange={(e) => setFabric(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#E4DDD0] px-3.5 py-2.5 text-sm" />
            </div>
          </div>

          {/* Variants */}
          <div className="space-y-3 border-t border-[#E4DDD0] pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">Variants</p>
              <button
                type="button"
                onClick={() => setVariants((v) => [...v, { size: "XL", color: "Off-White", stock: 10 }])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600"
              >
                <Plus className="h-3.5 w-3.5" /> Add Variant
              </button>
            </div>
            {variants.map((v, i) => (
              <div key={i} className="grid grid-cols-4 gap-2">
                <input value={v.size} onChange={(e) => setVariants((prev) => prev.map((r, idx) => idx === i ? { ...r, size: e.target.value } : r))} placeholder="Size" className="rounded-lg border border-[#E4DDD0] px-2.5 py-1.5 text-xs" />
                <input value={v.color} onChange={(e) => setVariants((prev) => prev.map((r, idx) => idx === i ? { ...r, color: e.target.value } : r))} placeholder="Colour" className="rounded-lg border border-[#E4DDD0] px-2.5 py-1.5 text-xs" />
                <input type="number" value={v.stock} onChange={(e) => setVariants((prev) => prev.map((r, idx) => idx === i ? { ...r, stock: Number(e.target.value) } : r))} placeholder="Stock" className="rounded-lg border border-[#E4DDD0] px-2.5 py-1.5 text-xs" />
                <button type="button" onClick={() => setVariants((prev) => prev.filter((_, idx) => idx !== i))} className="text-rose-500 justify-self-center">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Image Upload */}
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#E4DDD0] py-4 text-xs text-[#4A5568]">
            <Upload className="h-4 w-4" />
            <span>Upload images to Supabase Storage ({images.length} added)</span>
            <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files)} />
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="accent-[#D95D24]" />
            Published on Storefront
          </label>

          <div>
            <AdminButton type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Product"}
            </AdminButton>
          </div>
        </form>

        {/* Live Card Preview */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-[#E4DDD0] bg-white p-5 text-[#14213D]">
            <p className="text-xs uppercase tracking-[0.14em] text-[#4A5568] mb-3">Live Card Preview</p>
            <div className="aspect-[4/5] rounded-xl bg-[#F5F0E6] flex items-center justify-center text-xs text-[#4A5568]">
              {images[0] ? <img src={images[0]} alt={name} className="h-full w-full object-cover rounded-xl" /> : "4:5 Product Image"}
            </div>
            <p className="mt-3 text-sm font-medium">{name || "Product Name"}</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-sm font-semibold">₹{Number(price || 0).toLocaleString("en-IN")}</span>
              {discountPct > 0 && (
                <>
                  <span className="text-xs text-[#4A5568] line-through">₹{Number(mrp).toLocaleString("en-IN")}</span>
                  <span className="text-xs font-medium text-[#D95D24]">{discountPct}% off</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <AdminToast message={toast} />
    </div>
  );
}
