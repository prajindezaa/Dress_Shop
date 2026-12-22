"use client";

import { useState, type FormEvent } from "react";
import { ArrowUp, ArrowDown, Plus } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AdminButton, AdminToast } from "@/components/admin/ui";

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_visible?: boolean;
}

export function AdminCategoriesClient({
  initialCategories,
}: {
  initialCategories: CategoryRow[];
}) {
  const [categories, setCategories] = useState<CategoryRow[]>(initialCategories);
  const [name, setName] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const supabase = createBrowserSupabaseClient();
    const { data } = await supabase
      .from("categories")
      .insert({ name: name.trim(), slug, sort_order: categories.length })
      .select("*")
      .single();
    if (data) {
      setCategories((prev) => [...prev, data]);
      setName("");
      showToast("Category added");
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    [next[idx], next[target]] = [next[target], next[idx]];
    setCategories(next);
    showToast("Order updated");
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-cyan-600 font-semibold">
          Categories
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium">
          Manage Categories
        </h1>
      </div>

      <form onSubmit={handleCreate} className="flex gap-3 max-w-md">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name..."
          className="flex-1 rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2.5 text-sm"
        />
        <AdminButton type="submit">
          <Plus className="h-3.5 w-3.5" /> Add
        </AdminButton>
      </form>

      <div className="rounded-2xl border border-[#E4DDD0] bg-white text-[#14213D] shadow-xs divide-y divide-[#E4DDD0]">
        {categories.length === 0 ? (
          <p className="p-8 text-sm text-[#4A5568]">No categories in Supabase yet.</p>
        ) : (
          categories.map((c, idx) => (
            <div key={c.id} className="flex items-center justify-between px-5 py-3.5">
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-[#4A5568]">/{c.slug}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => move(idx, -1)} aria-label="Move up" className="rounded-lg border border-[#E4DDD0] p-1.5">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => move(idx, 1)} aria-label="Move down" className="rounded-lg border border-[#E4DDD0] p-1.5">
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <AdminToast message={toast} />
    </div>
  );
}
