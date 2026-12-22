"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import dynamic from "next/dynamic";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { LOGO_IMAGE } from "@/data/catalog";

const Admin3DScene = dynamic(
  () => import("@/components/admin/Admin3DScene").then((m) => m.Admin3DScene),
  { ssr: false, loading: () => <div className="h-full w-full" /> }
);

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const locked = attempts >= 5;

  const setSessionCookie = (token: string, maxAge: number) => {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `sb-access-token=${token}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (locked) return;
    setError("");
    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr || !data.session) {
        setAttempts((a) => a + 1);
        setError("Invalid credentials.");
        return;
      }

      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totp = factors?.totp?.[0];
      if (totp && totp.status === "verified") {
        setMfaFactorId(totp.id);
        return;
      }

      setSessionCookie(data.session.access_token, data.session.expires_in);
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleMfaVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (!mfaFactorId) return;
    setError("");
    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data: challenge, error: chErr } =
        await supabase.auth.mfa.challenge({ factorId: mfaFactorId });
      if (chErr || !challenge) {
        setError("Invalid verification code.");
        return;
      }
      const { error: verErr } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      });
      if (verErr) {
        setError("Invalid verification code.");
        return;
      }
      const { data: sess } = await supabase.auth.getSession();
      if (sess.session) {
        setSessionCookie(sess.session.access_token, sess.session.expires_in);
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#0B1120] text-[#14213D]">
      {/* Left: Interactive 3D Scene */}
      <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-10">
        <div className="flex items-center gap-3 text-[#F5F0E6]">
          <div className="relative h-9 w-9 overflow-hidden rounded-full border border-white/20 bg-white">
            <Image src={LOGO_IMAGE} alt="Sunday Fit" fill sizes="36px" className="object-cover" />
          </div>
          <span className="font-display text-2xl font-semibold">Sunday Fit Studio</span>
        </div>
        <div className="flex-1">
          <Admin3DScene />
        </div>
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
          Move cursor to interact with 3D garment
        </p>
      </div>

      {/* Right: Glass Login Card */}
      <div className="lg:col-span-6 flex items-center justify-center px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-sm rounded-2xl border border-white/15 bg-white/95 p-8 shadow-2xl backdrop-blur-md space-y-6"
        >
          <div className="text-center">
            <h1 className="font-display text-3xl font-medium">
              {mfaFactorId ? "Two-Factor Check" : "Admin Sign In"}
            </h1>
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-[#4A5568]">
              {mfaFactorId ? (
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Lock className="h-3 w-3 text-[#7C3AED]" />
              )}
              {mfaFactorId ? "Enter 6-digit authenticator code" : "Protected Access"}
            </p>
          </div>

          {mfaFactorId ? (
            <form onSubmit={handleMfaVerify} className="space-y-4">
              <input
                type="text"
                maxLength={6}
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="000000"
                className="w-full rounded-xl border border-[#E4DDD0] bg-white px-4 py-3 text-center text-lg tracking-[0.3em] focus:border-[#7C3AED] focus:outline-none"
              />
              {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#7C3AED] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
              >
                {loading ? "Verifying..." : "Verify Code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#4A5568]">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-[#4A5568]">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2.5 pr-10 text-sm focus:border-[#7C3AED] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5568]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
              {locked && (
                <p className="text-xs font-medium text-rose-600">
                  Too many attempts. Please try again later.
                </p>
              )}

              <button
                type="submit"
                disabled={loading || locked}
                className="w-full rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#D95D24] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-sm disabled:opacity-50"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          )}

          <div className="text-center">
            <Link href="/forgot-password" className="text-xs text-[#4A5568] underline">
              Forgot password?
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
