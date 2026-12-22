import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { AdminSkeleton } from "@/components/admin/ui";

async function AdminContent() {
  const { isAdmin, reason } = await verifyAdminSession();

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] text-[#14213D] flex items-center justify-center px-5">
        <div className="max-w-md w-full rounded-2xl border border-[#E4DDD0] bg-white p-8 text-center shadow-xs">
          <p className="text-xs uppercase tracking-[0.2em] text-[#D95D24] font-medium">
            Protected Area
          </p>
          <h1 className="mt-2 font-display text-3xl font-normal">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-[#4A5568]">
            {reason ?? "Sign in with an admin account to view the dashboard."}
          </p>
          <Link
            href="/admin/login"
            className="mt-6 inline-block rounded-xl bg-[#14213D] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
          >
            Admin Sign In
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const [ordersRes, customersRes, lowStockRes] = supabase
    ? await Promise.all([
        supabase
          .from("orders")
          .select("id, order_number, customer_name, total_inr, status, payment_method, created_at")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase.from("customers").select("id", { count: "exact", head: true }),
        supabase.from("product_variants").select("id").lte("stock", 5),
      ])
    : [{ data: [], error: null }, { count: 0, error: null }, { data: [], error: null }];

  if (ordersRes.error) {
    return (
      <div className="rounded-2xl border border-rose-300 bg-white p-6 text-sm text-rose-700">
        Failed to load dashboard data: {ordersRes.error.message}
      </div>
    );
  }

  return (
    <AdminDashboardClient
      initialOrders={ordersRes.data ?? []}
      totalCustomers={customersRes.count ?? 0}
      lowStockCount={lowStockRes.data?.length ?? 0}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F7F4] p-8">
          <AdminSkeleton rows={5} />
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
