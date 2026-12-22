import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminSkeleton } from "@/components/admin/ui";

async function SubscribersContent() {
  await connection();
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
  const { data: subscribers, error } = supabase
    ? await supabase.from("newsletter").select("*").order("created_at", { ascending: false })
    : { data: [], error: null };

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-300 bg-white p-6 text-sm text-rose-700">
        Failed to load subscribers: {error.message}
      </div>
    );
  }

  const list = subscribers ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-emerald-600 font-semibold">Newsletter</p>
        <h1 className="mt-1 font-display text-3xl font-medium">Subscribers ({list.length})</h1>
      </div>
      <div className="rounded-2xl border border-[#E4DDD0] bg-white text-[#14213D] shadow-xs divide-y divide-[#E4DDD0]">
        {list.length === 0 ? (
          <p className="p-8 text-sm text-[#4A5568]">No subscribers yet.</p>
        ) : (
          list.map((s) => (
            <div key={s.id} className="flex items-center justify-between px-5 py-3.5 text-sm">
              <span className="font-medium">{s.email}</span>
              <span className="text-xs text-[#4A5568]">{new Date(s.created_at).toLocaleDateString("en-IN")}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function AdminSubscribersPage() {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={4} /></div>}>
      <SubscribersContent />
    </Suspense>
  );
}
