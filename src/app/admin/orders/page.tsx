import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";
import { AdminSkeleton } from "@/components/admin/ui";

async function OrdersContent() {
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
  const { data: orders } = supabase
    ? await supabase
        .from("orders")
        .select("id, order_number, customer_name, customer_phone, total_inr, status, payment_method, created_at")
        .order("created_at", { ascending: false })
        .limit(200)
    : { data: [] };

  return <AdminOrdersClient initialOrders={orders ?? []} />;
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={6} /></div>}>
      <OrdersContent />
    </Suspense>
  );
}
