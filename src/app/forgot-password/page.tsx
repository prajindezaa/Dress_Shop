"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    const supabase = createBrowserSupabaseClient();
    await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setSent(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F0E6] px-5 text-[#14213D]">
      <div className="w-full max-w-md rounded-[6px] border border-[#E4DDD0] bg-white p-8 shadow-xs space-y-5">
        <h1 className="font-display text-3xl font-normal">Reset Password</h1>
        {sent ? (
          <p className="text-sm text-[#4A5568]">
            If an account exists for <strong>{email}</strong>, a reset link has been sent.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
            />
            <button type="submit" className="w-full rounded-[6px] bg-[#D95D24] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Send Reset Link
            </button>
          </form>
        )}
        <Link href="/login" className="block text-xs text-[#4A5568] underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
