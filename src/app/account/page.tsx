"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export default function AccountPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "addresses" | "wishlist">("orders");

  const handleLogout = async () => {
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      <Header />
      <main className="mx-auto max-w-5xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DDD0] pb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
              My Account
            </p>
            <h1 className="mt-2 font-display text-4xl font-normal">Profile &amp; Orders</h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-[6px] border border-[#14213D] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em]"
          >
            Log Out
          </button>
        </div>

        <div className="mt-6 flex gap-2">
          {(["orders", "addresses", "wishlist"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-[6px] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${
                tab === t
                  ? "bg-[#14213D] text-[#F5F0E6]"
                  : "border border-[#E4DDD0] bg-white text-[#14213D]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-[6px] border border-[#E4DDD0] bg-white p-6">
          {tab === "orders" && (
            <div className="text-sm text-[#4A5568]">
              <p>Your recent orders will appear here once placed while signed in.</p>
              <Link href="/order-tracking" className="mt-3 inline-block text-xs font-semibold text-[#D95D24] underline">
                Track an Order
              </Link>
            </div>
          )}
          {tab === "addresses" && (
            <p className="text-sm text-[#4A5568]">No saved addresses yet.</p>
          )}
          {tab === "wishlist" && (
            <p className="text-sm text-[#4A5568]">Tap the heart icon on any product in the Shop to save it here.</p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
