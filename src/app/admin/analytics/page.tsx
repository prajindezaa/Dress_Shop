import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminAnalyticsClient } from "@/components/admin/AdminAnalyticsClient";
import { AdminSkeleton } from "@/components/admin/ui";

async function AnalyticsContent() {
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
        .select("id, order_number, total_inr, status, created_at")
        .order("created_at", { ascending: false })
        .limit(500)
    : { data: [] };

  return <AdminAnalyticsClient orders={orders ?? []} />;
}

export default function AdminAnalyticsPage() {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={5} /></div>}>
      <AnalyticsContent />
    </Suspense>
  );
}
