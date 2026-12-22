import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminSkeleton } from "@/components/admin/ui";

async function CustomersContent() {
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
  const { data: customers, error } = supabase
    ? await supabase
        .from("customers")
        .select("id, full_name, phone, email, total_orders, total_spent_inr, last_order_at")
        .order("last_order_at", { ascending: false })
    : { data: [], error: null };

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-300 bg-white p-6 text-sm text-rose-700">
        Failed to load customers: {error.message}
      </div>
    );
  }

  const list = customers ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-sky-600 font-semibold">Customers</p>
        <h1 className="mt-1 font-display text-3xl font-medium">Customer Directory ({list.length})</h1>
      </div>
      <div className="rounded-2xl border border-[#E4DDD0] bg-white text-[#14213D] shadow-xs overflow-x-auto">
        {list.length === 0 ? (
          <p className="p-8 text-sm text-[#4A5568]">No customers yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-[0.14em]">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Orders</th>
                <th className="px-5 py-3">Total Spend</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="border-t border-[#E4DDD0] hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-medium">
                    <Link href={`/admin/customers/${c.id}`} className="text-[#D95D24] hover:underline">
                      {c.full_name}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-[#4A5568]">{c.phone}</td>
                  <td className="px-5 py-3.5 text-[#4A5568]">{c.email}</td>
                  <td className="px-5 py-3.5">{c.total_orders}</td>
                  <td className="px-5 py-3.5 font-semibold">₹{c.total_spent_inr.toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function AdminCustomersPage() {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={5} /></div>}>
      <CustomersContent />
    </Suspense>
  );
}
