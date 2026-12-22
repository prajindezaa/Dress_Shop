import { Suspense } from "react";
import Link from "next/link";
import { verifyAdminSession } from "@/lib/supabase/admin-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminSkeleton, AdminBadge } from "@/components/admin/ui";

async function NotificationsContent() {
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
  const [ordersRes, lowStockRes] = supabase
    ? await Promise.all([
        supabase.from("orders").select("id, order_number, customer_name, total_inr, created_at").order("created_at", { ascending: false }).limit(10),
        supabase.from("product_variants").select("id, size, color, stock, products(name)").lte("stock", 5).limit(10),
      ])
    : [{ data: [] }, { data: [] }];

  const orders = ordersRes.data ?? [];
  const lowStock = lowStockRes.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-emerald-600 font-semibold">Notifications</p>
        <h1 className="mt-1 font-display text-3xl font-medium">Alert Centre</h1>
      </div>

      <div className="space-y-3">
        {orders.map((o) => (
          <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex items-center justify-between rounded-2xl border border-[#E4DDD0] bg-white p-4 text-[#14213D] shadow-xs">
            <div>
              <p className="text-sm font-medium">New order {o.order_number} from {o.customer_name}</p>
              <p className="text-xs text-[#4A5568]">₹{o.total_inr.toLocaleString("en-IN")}</p>
            </div>
            <AdminBadge tone="violet">Order</AdminBadge>
          </Link>
        ))}
        {lowStock.map((v) => {
          const name = Array.isArray(v.products) ? v.products[0]?.name : (v.products as { name?: string } | null)?.name;
          return (
            <Link key={v.id} href="/admin/inventory" className="flex items-center justify-between rounded-2xl border border-[#E4DDD0] bg-white p-4 text-[#14213D] shadow-xs">
              <div>
                <p className="text-sm font-medium">Low stock: {name ?? "Product"} ({v.size}/{v.color})</p>
                <p className="text-xs text-[#4A5568]">{v.stock} remaining</p>
              </div>
              <AdminBadge tone="warning">Low Stock</AdminBadge>
            </Link>
          );
        })}
        {orders.length === 0 && lowStock.length === 0 && (
          <p className="rounded-2xl border border-[#E4DDD0] bg-white p-8 text-sm text-[#4A5568]">All caught up—no alerts.</p>
        )}
      </div>
    </div>
  );
}

export default function AdminNotificationsPage() {
  return (
    <Suspense fallback={<div className="p-8"><AdminSkeleton rows={4} /></div>}>
      <NotificationsContent />
    </Suspense>
  );
}
