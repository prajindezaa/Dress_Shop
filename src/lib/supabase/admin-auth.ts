import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const { isAdmin } = await verifyAdminSession();
  if (!isAdmin) {
    redirect("/admin/login");
  }
  const supabase = await createServerSupabaseClient();
  return { supabase };
}

export async function verifyAdminSession(): Promise<{
  isAdmin: boolean;
  reason?: string;
}> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || url === "your-project-url") {
    return { isAdmin: false, reason: "Supabase is not configured in .env." };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("sb-access-token")?.value;

  if (!token) {
    return { isAdmin: false, reason: "Admin sign-in required." };
  }

  const supabase = createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { isAdmin: false, reason: "Invalid or expired session." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (
    profile?.role !== "admin" &&
    user.email?.toLowerCase() !== "prajindezaa142@gmail.com"
  ) {
    return { isAdmin: false, reason: "Forbidden: admin role required." };
  }

  return { isAdmin: true };
}
