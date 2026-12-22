import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export async function createServerSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || url === "your-project-url") {
    return null;
  }

  if (serviceKey && serviceKey !== "your-service-role-key") {
    return createClient(url, serviceKey, {
      auth: { persistSession: false },
    });
  }

  if (!anonKey || anonKey === "your-anon-key") {
    return null;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("sb-access-token")?.value;

  return createClient(url, anonKey, {
    global: token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
    auth: { persistSession: false },
  });
}
