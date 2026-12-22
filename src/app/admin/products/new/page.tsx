import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { AdminProductFormClient } from "@/components/admin/AdminProductFormClient";
import { AdminSkeleton } from "@/components/admin/ui";

async function NewProductContent() {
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
  return <AdminProductFormClient />;
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={5} /></div>}>
      <NewProductContent />
    </Suspense>
  );
}
