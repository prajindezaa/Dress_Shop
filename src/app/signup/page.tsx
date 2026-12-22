"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, EyeOff } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { HERO_IMAGE, LOGO_IMAGE } from "@/data/catalog";

export default function CustomerSignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2 || !email.trim() || password.length < 6) {
      setError("Enter your name, valid email, and a password (min 6 characters).");
      return;
    }
    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: authErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: name.trim() } },
      });
      if (authErr) setError(authErr.message);
      else setDone(true);
    } catch {
      setError("Unable to create account right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F5F0E6] text-[#14213D]">
      <div className="hidden lg:block lg:col-span-6 relative bg-[#14213D]">
        <Image src={HERO_IMAGE} alt="Sunday Fit" fill priority sizes="50vw" className="object-cover opacity-85" />
      </div>

      <div className="lg:col-span-6 flex items-center justify-center px-5 py-12 sm:px-12">
        <div className="w-full max-w-md space-y-6">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="relative h-9 w-9 overflow-hidden rounded-full border border-[#E4DDD0]">
              <Image src={LOGO_IMAGE} alt="Sunday Fit" fill sizes="36px" className="object-cover" />
            </div>
            <span className="font-display text-2xl font-semibold">Sunday Fit</span>
          </Link>

          <h1 className="font-display text-4xl font-normal">Create Account</h1>

          {done ? (
            <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-6 text-sm text-[#4A5568]">
              Check <strong className="text-[#14213D]">{email}</strong> to verify your account, then{" "}
              <Link href="/login" className="text-[#D95D24] underline">sign in</Link>.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] bg-white px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] bg-white px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">Password</label>
                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-[6px] border border-[#E4DDD0] bg-white px-4 py-3 pr-10 text-sm focus:border-[#14213D] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5568]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {error && <p className="text-xs text-[#D95D24]">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-[6px] bg-[#D95D24] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white"
              >
                {loading ? "Creating..." : "Create Account"}
              </button>
            </form>
          )}

          <p className="text-xs text-[#4A5568]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#14213D] underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
