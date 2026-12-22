import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";
import { AdminSkeleton } from "@/components/admin/ui";

async function CategoriesContent() {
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
  const { data: categories } = supabase
    ? await supabase.from("categories").select("id, name, slug, sort_order, is_visible").order("sort_order", { ascending: true })
    : { data: [] };

  return <AdminCategoriesClient initialCategories={categories ?? []} />;
}

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={4} /></div>}>
      <CategoriesContent />
    </Suspense>
  );
}
