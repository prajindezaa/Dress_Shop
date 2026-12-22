"use client";

import { useState, type FormEvent } from "react";

export function NewsletterBlock() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (url && url !== "your-project-url") {
      const { createBrowserSupabaseClient } = await import("@/lib/supabase/client");
      await createBrowserSupabaseClient()
        .from("newsletter")
        .insert({ email: email.trim().toLowerCase() });
    }
    setJoined(true);
    setEmail("");
  };

  return (
    <section className="bg-[#14213D] py-16 sm:py-20 text-[#F5F0E6]">
      <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
        <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
          The Sunday Letter
        </p>
        <h2 className="mt-2 font-display text-3xl sm:text-5xl font-normal">
          First word on new drops
        </h2>
        <p className="mt-3 text-sm text-[#F5F0E6]/75">
          Seasonal lookbooks and restock notes—straight to your inbox.
        </p>

        {joined ? (
          <p className="mt-6 text-sm font-medium text-[#D95D24]">
            Thank you for subscribing.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 rounded-[6px] border border-[#F5F0E6]/20 bg-white/10 px-4 py-3 text-sm text-[#F5F0E6] placeholder:text-[#F5F0E6]/50 focus:border-[#D95D24] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-[6px] bg-[#D95D24] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white"
            >
              Subscribe
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
