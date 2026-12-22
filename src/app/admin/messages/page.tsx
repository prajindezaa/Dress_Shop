import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";

async function MessagesContent() {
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
  const { data: messages } = supabase
    ? await supabase.from("messages").select("*").order("created_at", { ascending: false })
    : { data: [] };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-indigo-600 font-semibold">Messages</p>
          <h1 className="mt-1 font-display text-3xl font-medium">Customer Inbox</h1>
        </div>
        {!messages || messages.length === 0 ? (
          <div className="rounded-2xl border border-[#E4DDD0] bg-white p-8 text-sm text-[#4A5568]">
            Inbox is empty. Contact form submissions appear here.
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="rounded-2xl border border-[#E4DDD0] bg-white p-5 text-[#14213D] shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{m.name} · <span className="text-xs text-[#4A5568]">{m.email}</span></p>
                  <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
                    {m.status}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#4A5568]">{m.topic}</p>
                <p className="mt-2 text-sm text-[#4A5568]">{m.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default function AdminMessagesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs uppercase tracking-[0.16em]">Loading messages...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
