import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminProductFormClient } from "@/components/admin/AdminProductFormClient";
import { AdminSkeleton } from "@/components/admin/ui";

async function EditProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
  const { data: product } = supabase
    ? await supabase.from("products").select("*").eq("id", id).single()
    : { data: null };

  if (!product) notFound();

  return <AdminProductFormClient initial={product} />;
}

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={5} /></div>}>
      <EditProductContent params={params} />
    </Suspense>
  );
}
