import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";

async function CouponsContent() {
  const { isAdmin } = await verifyAdminSession();
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] p-6">
        <Link href="/admin/login" className="rounded-xl bg-[#14213D] px-6 py-3 text-xs font-semibold uppercase text-white">
          Admin Sign In
        </Link>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data: coupons } = supabase
    ? await supabase.from("coupons").select("*").order("created_at", { ascending: false })
    : { data: [] };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-pink-600 font-semibold">Coupons</p>
          <h1 className="mt-1 font-display text-3xl font-medium">Discount Tickets</h1>
        </div>
        {!coupons || coupons.length === 0 ? (
          <div className="rounded-2xl border border-[#E4DDD0] bg-white p-8 text-sm text-[#4A5568]">
            No coupons created yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {coupons.map((c) => (
              <div key={c.id} className="rounded-2xl border border-dashed border-pink-400/50 bg-white p-5 text-[#14213D] shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-base font-bold text-pink-600">{c.code}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${c.is_active ? "bg-emerald-500/15 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {c.is_active ? "Active" : "Off"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#4A5568]">
                  {c.discount_type === "percent" ? `${c.discount_value}% off` : `₹${c.discount_value} off`} · Min ₹{c.min_order_inr}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default function AdminCouponsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs uppercase tracking-[0.16em]">Loading coupons...</div>}>
      <CouponsContent />
    </Suspense>
  );
}
