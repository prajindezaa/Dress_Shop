"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Clock,
  AlertTriangle,
  Plus,
  Volume2,
  VolumeX,
} from "lucide-react";
import dynamic from "next/dynamic";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

const Admin3DScene = dynamic(
  () => import("@/components/admin/Admin3DScene").then((m) => m.Admin3DScene),
  { ssr: false, loading: () => null }
);

interface LiveOrder {
  id: string;
  order_number: string;
  customer_name: string;
  total_inr: number;
  status: string;
  payment_method?: string;
  created_at: string;
}

function CountUp({ value, prefix = "" }: { value: number; prefix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const duration = 500;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(value * t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <span>
      {prefix}
      {display.toLocaleString("en-IN")}
    </span>
  );
}

function playChime() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // ignore audio errors
  }
}

export function AdminDashboardClient({
  initialOrders,
  totalCustomers,
  lowStockCount,
}: {
  initialOrders: LiveOrder[];
  totalCustomers: number;
  lowStockCount: number;
}) {
  const [orders, setOrders] = useState<LiveOrder[]>(initialOrders);
  const [customersCount, setCustomersCount] = useState(totalCustomers);
  const [lowStock, setLowStock] = useState(lowStockCount);
  const [range, setRange] = useState<"7d" | "30d" | "90d">("30d");
  const [soundOn, setSoundOn] = useState(false);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!url || url === "your-project-url") return;
    const supabase = createBrowserSupabaseClient();
    Promise.all([
      supabase
        .from("orders")
        .select("id, order_number, customer_name, total_inr, status, payment_method, created_at")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase.from("customers").select("id", { count: "exact", head: true }),
      supabase.from("product_variants").select("id", { count: "exact", head: true }).lte("stock", 5),
    ]).then(([ordRes, custRes, stockRes]) => {
      if (ordRes.data) setOrders(ordRes.data);
      if (typeof custRes.count === "number") setCustomersCount(custRes.count);
      if (typeof stockRes.count === "number") setLowStock(stockRes.count);
    });
    const ch = supabase
      .channel("dashboard-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setOrders((prev) => [payload.new as LiveOrder, ...prev]);
            if (soundOn) playChime();
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as LiveOrder;
            setOrders((prev) =>
              prev.map((o) => (o.id === updated.id ? updated : o))
            );
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [soundOn]);

  const filteredOrders = useMemo(() => {
    const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
    const cutoff = now - days * 86400000;
    return orders.filter((o) => new Date(o.created_at).getTime() >= cutoff);
  }, [orders, range, now]);

  const todayRevenue = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return orders
      .filter((o) => o.created_at.slice(0, 10) === todayStr)
      .reduce((s, o) => s + o.total_inr, 0);
  }, [orders]);

  const pendingCount = orders.filter(
    (o) => o.status === "placed" || o.status === "confirmed"
  ).length;

  const kpis = [
    { label: "Today's Revenue", value: todayRevenue, prefix: "₹", icon: IndianRupee, color: "text-violet-600", bg: "from-violet-500/15 to-violet-500/5 border-violet-500/25" },
    { label: "Orders", value: filteredOrders.length, prefix: "", icon: ShoppingBag, color: "text-orange-600", bg: "from-orange-500/15 to-orange-500/5 border-orange-500/25" },
    { label: "Customers", value: customersCount, prefix: "", icon: Users, color: "text-sky-600", bg: "from-sky-500/15 to-sky-500/5 border-sky-500/25" },
    { label: "Pending Orders", value: pendingCount, prefix: "", icon: Clock, color: "text-amber-600", bg: "from-amber-500/15 to-amber-500/5 border-amber-500/25" },
    { label: "Low Stock", value: lowStock, prefix: "", icon: AlertTriangle, color: "text-rose-600", bg: "from-rose-500/15 to-rose-500/5 border-rose-500/25" },
  ];

  return (
    <div className="space-y-8">
      {/* Header with subtle 3D background */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E4DDD0] bg-[#14213D] p-6 sm:p-8 text-[#F5F0E6]">
        <div className="hidden md:block pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-30">
          <Admin3DScene />
        </div>
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#D95D24] font-semibold">
              Sunday Fit Studio
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-normal">
              Good day, Admin
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D95D24] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Product
            </Link>
            <Link
              href="/admin/orders"
              className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white"
            >
              Pending ({pendingCount})
            </Link>
          </div>
        </div>
      </div>

      {/* 5 Count-Up KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {kpis.map((k, idx) => {
          const Icon = k.icon;
          return (
            <motion.div
              key={k.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className={`rounded-2xl border bg-gradient-to-br p-5 shadow-xs ${k.bg}`}
            >
              <Icon className={`h-5 w-5 ${k.color}`} />
              <p className="mt-3 text-[11px] uppercase tracking-[0.14em] opacity-75">
                {k.label}
              </p>
              <p className="mt-1 font-display text-3xl font-semibold">
                <CountUp value={k.value} prefix={k.prefix} />
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Sales Switch & Live Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#E4DDD0] bg-white p-6 text-[#14213D] shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-medium">Sales Overview</h2>
              <p className="mt-0.5 text-xs text-[#4A5568]">
                Total:{" "}
                <strong className="text-[#14213D]">
                  ₹{filteredOrders.reduce((s, o) => s + o.total_inr, 0).toLocaleString("en-IN")}
                </strong>{" "}
                · Avg:{" "}
                <strong className="text-[#14213D]">
                  ₹
                  {(filteredOrders.length > 0
                    ? Math.round(
                        filteredOrders.reduce((s, o) => s + o.total_inr, 0) /
                          filteredOrders.length
                      )
                    : 0
                  ).toLocaleString("en-IN")}
                </strong>
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[#E4DDD0] p-1">
              {(["7d", "30d", "90d"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium uppercase ${
                    range === r ? "bg-violet-600 text-white" : "text-[#4A5568]"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          {filteredOrders.length === 0 ? (
            <p className="mt-8 text-sm text-[#4A5568]">No sales data yet for this period.</p>
          ) : (
            (() => {
              const chartOrders = filteredOrders.slice(0, 8).reverse();
              const maxVal = Math.max(...chartOrders.map((x) => x.total_inr), 1);
              return (
                <div className="mt-6 flex h-48 items-end gap-3 pt-6">
                  {chartOrders.map((o) => {
                    const pct = Math.max(14, Math.round((o.total_inr / maxVal) * 100));
                    return (
                      <div key={o.id} className="flex flex-1 flex-col items-center gap-1.5 h-full justify-end min-w-0">
                        <span className="text-[10px] font-semibold text-[#14213D] truncate">
                          ₹{o.total_inr.toLocaleString("en-IN")}
                        </span>
                        <div
                          title={`${o.order_number} · ${o.customer_name} · ₹${o.total_inr.toLocaleString("en-IN")}`}
                          className="w-full max-w-[56px] rounded-t-lg bg-gradient-to-t from-violet-600 to-orange-500 transition-all"
                          style={{ height: `${pct}%` }}
                        />
                        <span className="text-[10px] text-[#4A5568] truncate w-full text-center">
                          {o.order_number.replace("SF-", "#")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })()
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#E4DDD0] bg-white p-6 text-[#14213D] shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-medium">Live Orders</h2>
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              aria-label="Toggle order sound"
              className="rounded-xl border border-[#E4DDD0] p-2 text-[#4A5568]"
            >
              {soundOn ? <Volume2 className="h-4 w-4 text-emerald-600" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
          {orders.length === 0 ? (
            <p className="mt-6 text-sm text-[#4A5568]">Waiting for live orders...</p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {orders.slice(0, 5).map((o) => (
                <motion.div
                  key={o.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center justify-between rounded-xl border border-[#E4DDD0] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold">{o.order_number}</p>
                    <p className="text-[#4A5568]">{o.customer_name}</p>
                  </div>
                  <span className="font-semibold">₹{o.total_inr.toLocaleString("en-IN")}</span>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
