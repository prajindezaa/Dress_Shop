import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { AdminShell } from "@/components/admin/AdminShell";

async function SettingsContent() {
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
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-slate-600 font-semibold">Settings</p>
        <h1 className="mt-1 font-display text-3xl font-medium">Store &amp; Admin Settings</h1>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-6 text-[#14213D] shadow-xs">
          <h2 className="font-display text-xl font-medium">Shipping &amp; COD</h2>
          <p className="mt-2 text-sm text-[#4A5568]">Free shipping above ₹999 · Flat ₹79 below · Cash on Delivery enabled.</p>
        </div>
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-6 text-[#14213D] shadow-xs">
          <h2 className="font-display text-xl font-medium">Admin Security</h2>
          <p className="mt-2 text-sm text-[#4A5568]">Server-side role check active on all <code className="bg-slate-100 px-1.5 py-0.5 rounded">/admin</code> routes.</p>
        </div>
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs uppercase tracking-[0.16em]">Loading settings...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
