"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AdminBadge, AdminButton, AdminToast } from "@/components/admin/ui";

export interface CouponRow {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_inr: number;
  usage_limit: number | null;
  used_count: number;
  is_active: boolean;
}

export function AdminOffersClient({ initialCoupons }: { initialCoupons: CouponRow[] }) {
  const [coupons, setCoupons] = useState<CouponRow[]>(initialCoupons);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "flat">("percent");
  const [value, setValue] = useState("10");
  const [minOrder, setMinOrder] = useState("999");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    const supabase = createBrowserSupabaseClient();
    const { data } = await supabase
      .from("coupons")
      .insert({
        code: code.trim().toUpperCase(),
        discount_type: type,
        discount_value: Number(value) || 10,
        min_order_inr: Number(minOrder) || 0,
        is_active: true,
      })
      .select("*")
      .single();
    if (data) {
      setCoupons((prev) => [data, ...prev]);
      setCode("");
      showToast("Coupon created");
    }
  };

  const toggleActive = async (c: CouponRow) => {
    const next = !c.is_active;
    setCoupons((prev) => prev.map((x) => (x.id === c.id ? { ...x, is_active: next } : x)));
    await createBrowserSupabaseClient().from("coupons").update({ is_active: next }).eq("id", c.id);
    showToast(`${c.code} ${next ? "activated" : "paused"}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-pink-600 font-semibold">Offers</p>
        <h1 className="mt-1 font-display text-3xl font-medium">Coupons &amp; Discounts</h1>
      </div>

      <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E4DDD0] bg-white p-5 text-[#14213D] sm:grid-cols-5">
        <input
          type="text"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Code (e.g. SUNDAY10)"
          className="rounded-xl border border-[#E4DDD0] px-3 py-2 text-xs uppercase"
        />
        <select value={type} onChange={(e) => setType(e.target.value as "percent" | "flat")} className="rounded-xl border border-[#E4DDD0] bg-white px-3 py-2 text-xs">
          <option value="percent">Percentage (%)</option>
          <option value="flat">Flat (₹)</option>
        </select>
        <input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Value" className="rounded-xl border border-[#E4DDD0] px-3 py-2 text-xs" />
        <input type="number" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} placeholder="Min Order (₹)" className="rounded-xl border border-[#E4DDD0] px-3 py-2 text-xs" />
        <AdminButton type="submit">
          <Plus className="h-3.5 w-3.5" /> Create
        </AdminButton>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {coupons.map((c) => (
          <div key={c.id} className="rounded-2xl border border-dashed border-pink-400/50 bg-white p-5 text-[#14213D] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-base font-bold text-pink-600">{c.code}</span>
              <button type="button" onClick={() => toggleActive(c)}>
                <AdminBadge tone={c.is_active ? "success" : "neutral"}>
                  {c.is_active ? "Active" : "Paused"}
                </AdminBadge>
              </button>
            </div>
            <p className="mt-2 text-sm text-[#4A5568]">
              {c.discount_type === "percent" ? `${c.discount_value}% off` : `₹${c.discount_value} off`} · Min ₹{c.min_order_inr}
            </p>
            <p className="mt-1 text-xs text-[#4A5568]">Used {c.used_count} times</p>
          </div>
        ))}
      </div>

      <AdminToast message={toast} />
    </div>
  );
}
