"use client";

import { useMemo, useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AdminBadge, AdminToast } from "@/components/admin/ui";

export interface InventoryVariantRow {
  id: string;
  size: string;
  color: string;
  stock: number;
  product_name: string;
}

export function AdminInventoryClient({
  initialVariants,
}: {
  initialVariants: InventoryVariantRow[];
}) {
  const [variants, setVariants] = useState<InventoryVariantRow[]>(initialVariants);
  const [threshold, setThreshold] = useState(5);
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");
  const [history, setHistory] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const filtered = useMemo(() => {
    return variants.filter((v) => {
      if (filter === "out") return v.stock === 0;
      if (filter === "low") return v.stock > 0 && v.stock <= threshold;
      return true;
    });
  }, [variants, filter, threshold]);

  const updateStock = async (row: InventoryVariantRow, nextStock: number) => {
    const clean = Math.max(0, nextStock);
    setVariants((prev) => prev.map((v) => (v.id === row.id ? { ...v, stock: clean } : v)));
    setHistory((prev) => [
      `${row.product_name} (${row.size}/${row.color}): ${row.stock} → ${clean}`,
      ...prev.slice(0, 9),
    ]);
    const supabase = createBrowserSupabaseClient();
    await supabase.from("product_variants").update({ stock: clean }).eq("id", row.id);
    showToast("Stock updated");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-amber-600 font-semibold">
            Inventory
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium">
            Variant Stock Matrix
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-[#4A5568]">
            Low-stock threshold:
            <input
              type="number"
              min={1}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value) || 5)}
              className="w-16 rounded-lg border border-[#E4DDD0] bg-white px-2 py-1 text-xs"
            />
          </label>

          <div className="inline-flex rounded-xl border border-[#E4DDD0] bg-white p-1">
            {(
              [
                { id: "all", label: "All" },
                { id: "low", label: "Low Stock" },
                { id: "out", label: "Out of Stock" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-lg px-3 py-1 text-xs font-medium ${
                  filter === f.id ? "bg-[#14213D] text-white" : "text-[#4A5568]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E4DDD0] bg-white text-[#14213D] shadow-xs overflow-x-auto">
        {filtered.length === 0 ? (
          <p className="p-8 text-sm text-[#4A5568]">No variants match this filter.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-[0.14em]">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Size</th>
                <th className="px-5 py-3">Colour</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Inline Stock Edit</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => (
                <tr key={v.id} className="border-t border-[#E4DDD0]">
                  <td className="px-5 py-3.5 font-medium">{v.product_name}</td>
                  <td className="px-5 py-3.5">{v.size}</td>
                  <td className="px-5 py-3.5 text-[#4A5568]">{v.color}</td>
                  <td className="px-5 py-3.5">
                    <AdminBadge
                      tone={
                        v.stock === 0
                          ? "danger"
                          : v.stock <= threshold
                          ? "warning"
                          : "success"
                      }
                    >
                      {v.stock === 0
                        ? "Out of Stock"
                        : v.stock <= threshold
                        ? "Low Stock"
                        : "In Stock"}
                    </AdminBadge>
                  </td>
                  <td className="px-5 py-3.5">
                    <input
                      type="number"
                      min={0}
                      value={v.stock}
                      onChange={(e) => updateStock(v, Number(e.target.value))}
                      className="w-20 rounded-lg border border-[#E4DDD0] px-2.5 py-1 text-xs font-semibold"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {history.length > 0 && (
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-5 text-[#14213D]">
          <h2 className="font-display text-xl font-medium">Stock History</h2>
          <ul className="mt-3 space-y-1.5 text-xs text-[#4A5568]">
            {history.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>
      )}

      <AdminToast message={toast} />
    </div>
  );
}
