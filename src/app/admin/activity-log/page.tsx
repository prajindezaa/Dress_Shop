import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminSkeleton } from "@/components/admin/ui";

async function ActivityLogContent() {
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
  const { data: logs } = supabase
    ? await supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(50)
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-rose-600 font-semibold">Activity Log</p>
        <h1 className="mt-1 font-display text-3xl font-medium">Audit Trail</h1>
      </div>
      <div className="rounded-2xl border border-[#E4DDD0] bg-white text-[#14213D] shadow-xs divide-y divide-[#E4DDD0]">
        {!logs || logs.length === 0 ? (
          <p className="p-8 text-sm text-[#4A5568]">No activity recorded yet.</p>
        ) : (
          logs.map((l) => (
            <div key={l.id} className="flex items-center justify-between px-5 py-3.5 text-sm">
              <span className="font-medium">{l.action}</span>
              <span className="text-xs text-[#4A5568]">{new Date(l.created_at).toLocaleString("en-IN")}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function AdminActivityLogPage() {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={5} /></div>}>
      <ActivityLogContent />
    </Suspense>
  );
}
