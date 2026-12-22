import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";
import { AdminSkeleton } from "@/components/admin/ui";

async function ProductsContent() {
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
  const { data: products } = supabase
    ? await supabase
        .from("products")
        .select("id, slug, name, category, gender, price_inr, mrp_inr, is_published")
        .order("created_at", { ascending: false })
    : { data: [] };

  return <AdminProductsClient initialProducts={products ?? []} />;
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={6} /></div>}>
      <ProductsContent />
    </Suspense>
  );
}
