"use client";

import { useState, type FormEvent } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AdminButton, AdminInput, AdminToast, GlassCard } from "@/components/admin/ui";

export default function AdminProfilePage() {
  const [fullName, setFullName] = useState("Admin");
  const [phone, setPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = createBrowserSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      showToast("Please sign in again.");
      return;
    }
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName.trim(), phone: phone.trim() || null })
      .eq("id", user.id);
    if (error) showToast(error.message);
    else showToast("Profile updated.");
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast("Password must be at least 6 characters.");
      return;
    }
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) showToast(error.message);
    else {
      setNewPassword("");
      showToast("Password updated.");
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--admin-accent)] font-semibold">
          Account
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium">Admin Profile</h1>
      </div>

      <GlassCard>
        <h2 className="font-display text-2xl font-medium mb-4">Profile Details</h2>
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[var(--admin-muted)] mb-1.5">
              Full Name
            </label>
            <AdminInput value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[var(--admin-muted)] mb-1.5">
              Phone
            </label>
            <AdminInput value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" />
          </div>
          <AdminButton type="submit">Save Profile</AdminButton>
        </form>
      </GlassCard>

      <GlassCard>
        <h2 className="font-display text-2xl font-medium mb-4">Security</h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[var(--admin-muted)] mb-1.5">
              New Password
            </label>
            <AdminInput
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
            />
          </div>
          <AdminButton type="submit" variant="secondary">Update Password</AdminButton>
        </form>
      </GlassCard>

      <AdminToast message={toast} />
    </div>
  );
}
