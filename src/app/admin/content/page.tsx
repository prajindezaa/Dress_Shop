import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";

async function ContentManager() {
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

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-emerald-600 font-semibold">Content</p>
          <h1 className="mt-1 font-display text-3xl font-medium">Storefront Banners &amp; Highlights</h1>
        </div>
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-6 text-sm text-[#4A5568] shadow-xs">
          Manage announcement bar text, hero banner, and featured collections stored in <code className="bg-slate-100 px-1.5 py-0.5 rounded">public.site_content</code>.
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminContentPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs uppercase tracking-[0.16em]">Loading content...</div>}>
      <ContentManager />
    </Suspense>
  );
}
