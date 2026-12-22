"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGrid, List, Plus, Search, Download, Trash2 } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AdminBadge, AdminButton, AdminToast } from "@/components/admin/ui";

export interface AdminProductRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  gender: string;
  price_inr: number;
  mrp_inr?: number | null;
  is_published: boolean;
}

export function AdminProductsClient({ initialProducts }: { initialProducts: AdminProductRow[] }) {
  const [products, setProducts] = useState<AdminProductRow[]>(initialProducts);
  const [view, setView] = useState<"table" | "grid">("table");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (status === "published" && !p.is_published) return false;
      if (status === "draft" && p.is_published) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.slug.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, search, category, status]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const bulkPublish = async (publish: boolean) => {
    if (selected.length === 0) return;
    setProducts((prev) => prev.map((p) => (selected.includes(p.id) ? { ...p, is_published: publish } : p)));
    await createBrowserSupabaseClient().from("products").update({ is_published: publish }).in("id", selected);
    showToast(`${selected.length} products ${publish ? "published" : "unpublished"}.`);
    setSelected([]);
  };

  const bulkDelete = async () => {
    if (selected.length === 0) return;
    if (!window.confirm(`Delete ${selected.length} selected products?`)) return;
    setProducts((prev) => prev.filter((p) => !selected.includes(p.id)));
    await createBrowserSupabaseClient().from("products").delete().in("id", selected);
    showToast("Selected products deleted.");
    setSelected([]);
  };

  const exportCsv = () => {
    const csv = [
      "Name,Slug,Category,Gender,Price,Published",
      ...filtered.map((p) => `"${p.name}",${p.slug},${p.category},${p.gender},${p.price_inr},${p.is_published}`),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sunday-fit-products.csv";
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-teal-600 font-semibold">Products</p>
          <h1 className="mt-1 font-display text-3xl font-medium">Catalog ({filtered.length})</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <AdminButton variant="secondary" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </AdminButton>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D95D24] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
          >
            <Plus className="h-3.5 w-3.5" /> New Product
          </Link>
        </div>
      </div>

      {/* Filters & View Toggle */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E4DDD0] bg-white p-4 text-[#14213D]">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A5568]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-xl border border-[#E4DDD0] pl-9 pr-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-[#E4DDD0] bg-white px-3 py-2 text-xs">
          <option value="all">All Categories</option>
          {["T-Shirts", "Polos", "Shirts", "Hoodies", "Sweatshirts", "Pants", "Joggers"].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-[#E4DDD0] bg-white px-3 py-2 text-xs">
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <div className="inline-flex rounded-xl border border-[#E4DDD0] p-1">
          <button type="button" onClick={() => setView("table")} aria-label="Table view" className={`rounded-lg p-1.5 ${view === "table" ? "bg-[#14213D] text-white" : ""}`}>
            <List className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setView("grid")} aria-label="Grid view" className={`rounded-lg p-1.5 ${view === "grid" ? "bg-[#14213D] text-white" : ""}`}>
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selected.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#14213D] px-4 py-3 text-xs text-white">
          <span>{selected.length} selected</span>
          <div className="flex flex-wrap gap-2">
            <AdminButton variant="secondary" onClick={() => bulkPublish(true)}>Publish</AdminButton>
            <AdminButton variant="secondary" onClick={() => bulkPublish(false)}>Unpublish</AdminButton>
            <AdminButton variant="danger" onClick={bulkDelete}>
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </AdminButton>
          </div>
        </div>
      )}

      {view === "table" ? (
        <div className="rounded-2xl border border-[#E4DDD0] bg-white text-[#14213D] shadow-xs overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-[0.14em]">
              <tr>
                <th className="px-4 py-3 w-10" />
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-[#E4DDD0]">
                  <td className="px-4 py-3">
                    <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleSelect(p.id)} className="accent-[#D95D24]" />
                  </td>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-[#4A5568]">{p.category}</td>
                  <td className="px-4 py-3 font-semibold">₹{p.price_inr.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">
                    <AdminBadge tone={p.is_published ? "success" : "neutral"}>
                      {p.is_published ? "Published" : "Draft"}
                    </AdminBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/products/${p.id}/edit`} className="text-xs font-semibold text-[#D95D24] hover:underline">
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <Link key={p.id} href={`/admin/products/${p.id}/edit`} className="rounded-2xl border border-[#E4DDD0] bg-white p-5 text-[#14213D] shadow-xs hover:border-teal-600 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.12em] text-[#4A5568]">{p.category}</span>
                <AdminBadge tone={p.is_published ? "success" : "neutral"}>{p.is_published ? "Published" : "Draft"}</AdminBadge>
              </div>
              <h3 className="mt-2 font-display text-2xl font-medium">{p.name}</h3>
              <p className="mt-1 text-sm font-semibold">₹{p.price_inr.toLocaleString("en-IN")}</p>
            </Link>
          ))}
        </div>
      )}

      <AdminToast message={toast} />
    </div>
  );
}
