import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";
import { AdminSkeleton } from "@/components/admin/ui";

async function InventoryContent() {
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
  const { data: variants } = supabase
    ? await supabase
        .from("product_variants")
        .select("id, size, color, stock, products(name)")
        .order("stock", { ascending: true })
        .limit(200)
    : { data: [] };

  const mapped = (variants ?? []).map((v) => ({
    id: v.id,
    size: v.size,
    color: v.color,
    stock: v.stock,
    product_name: Array.isArray(v.products)
      ? v.products[0]?.name ?? "—"
      : (v.products as { name?: string } | null)?.name ?? "—",
  }));

  return <AdminInventoryClient initialVariants={mapped} />;
}

export default function AdminInventoryPage() {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={6} /></div>}>
      <InventoryContent />
    </Suspense>
  );
}
