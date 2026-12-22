import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminOrderDetailClient } from "@/components/admin/AdminOrderDetailClient";
import { AdminSkeleton } from "@/components/admin/ui";

async function OrderDetailContent({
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
  const { data: order } = supabase
    ? await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("id", id)
        .single()
    : { data: null };

  if (!order) {
    return (
      <div className="rounded-2xl border border-[#E4DDD0] bg-white p-8 text-center text-[#14213D]">
        <h1 className="font-display text-2xl font-medium">Order Not Found</h1>
        <p className="mt-2 text-sm text-[#4A5568]">No order exists with ID {id}.</p>
        <Link href="/admin/orders" className="mt-4 inline-block rounded-xl bg-[#14213D] px-5 py-2.5 text-xs font-semibold uppercase text-white">
          Back to Orders
        </Link>
      </div>
    );
  }

  return <AdminOrderDetailClient order={order} />;
}

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={5} /></div>}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
