"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    const supabase = createBrowserSupabaseClient();
    const { error: err } = await supabase.auth.updateUser({ password });
    if (err) setError(err.message);
    else router.push("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F0E6] px-5 text-[#14213D]">
      <div className="w-full max-w-md rounded-[6px] border border-[#E4DDD0] bg-white p-8 shadow-xs space-y-5">
        <h1 className="font-display text-3xl font-normal">Set New Password</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min 6 characters)"
            className="w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
          />
          {error && <p className="text-xs text-[#D95D24]">{error}</p>}
          <button type="submit" className="w-full rounded-[6px] bg-[#D95D24] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
