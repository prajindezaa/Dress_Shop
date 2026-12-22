import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminOffersClient } from "@/components/admin/AdminOffersClient";
import { AdminSkeleton } from "@/components/admin/ui";

async function OffersContent() {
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

  return <AdminOffersClient initialCoupons={coupons ?? []} />;
}

export default function AdminOffersPage() {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={4} /></div>}>
      <OffersContent />
    </Suspense>
  );
}
