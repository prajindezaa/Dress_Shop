import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminSkeleton } from "@/components/admin/ui";

async function CustomerDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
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
  const { data: customer } = supabase
    ? await supabase.from("customers").select("*").eq("id", id).single()
    : { data: null };

  if (!customer) {
    return (
      <div className="rounded-2xl border border-[#E4DDD0] bg-white p-8 text-center text-[#14213D]">
        <h1 className="font-display text-2xl font-medium">Customer Not Found</h1>
        <Link href="/admin/customers" className="mt-4 inline-block rounded-xl bg-[#14213D] px-5 py-2.5 text-xs font-semibold uppercase text-white">
          Back to Customers
        </Link>
      </div>
    );
  }

  const { data: orders } = supabase
    ? await supabase
        .from("orders")
        .select("id, order_number, total_inr, status, created_at")
        .eq("customer_phone", customer.phone)
        .order("created_at", { ascending: false })
    : { data: [] };

  return (
    <div className="space-y-6">
      <Link href="/admin/customers" className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5568]">
        ← Back to Customers
      </Link>

      <div className="rounded-2xl border border-[#E4DDD0] bg-white p-6 text-[#14213D] shadow-xs">
        <h1 className="font-display text-3xl font-medium">{customer.full_name}</h1>
        <p className="mt-1 text-sm text-[#4A5568]">{customer.phone} · {customer.email}</p>
        <div className="mt-4 flex gap-6 text-sm">
          <span><strong>{customer.total_orders}</strong> Orders</span>
          <span><strong>₹{customer.total_spent_inr.toLocaleString("en-IN")}</strong> Total Spent</span>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E4DDD0] bg-white p-6 text-[#14213D] shadow-xs">
        <h2 className="font-display text-2xl font-medium mb-4">Order History</h2>
        {!orders || orders.length === 0 ? (
          <p className="text-sm text-[#4A5568]">No orders found.</p>
        ) : (
          <div className="space-y-2.5">
            {orders.map((o) => (
              <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex items-center justify-between rounded-xl border border-[#E4DDD0] p-3.5 text-sm hover:bg-slate-50">
                <span className="font-semibold">{o.order_number}</span>
                <span className="capitalize text-xs text-[#4A5568]">{o.status}</span>
                <span className="font-semibold">₹{o.total_inr.toLocaleString("en-IN")}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={4} /></div>}>
      <CustomerDetailContent params={params} />
    </Suspense>
  );
}
