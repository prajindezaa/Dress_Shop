"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Download } from "lucide-react";
import { AdminButton } from "@/components/admin/ui";

interface OrderRow {
  id: string;
  order_number: string;
  total_inr: number;
  status: string;
  created_at: string;
}

export function AdminAnalyticsClient({ orders }: { orders: OrderRow[] }) {
  const [range, setRange] = useState<"7d" | "30d" | "90d">("30d");
  const [now] = useState(() => Date.now());

  const filtered = useMemo(() => {
    const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
    const cutoff = now - days * 86400000;
    return orders.filter((o) => new Date(o.created_at).getTime() >= cutoff);
  }, [orders, range, now]);

  const revenue = filtered.reduce((s, o) => s + o.total_inr, 0);
  const aov = filtered.length > 0 ? Math.round(revenue / filtered.length) : 0;
  const cancelled = filtered.filter((o) => o.status === "cancelled").length;
  const cancelRate =
    filtered.length > 0 ? Math.round((cancelled / filtered.length) * 100) : 0;

  const statuses = ["placed", "confirmed", "packed", "shipped", "delivered", "cancelled"].map(
    (s) => ({
      status: s,
      count: filtered.filter((o) => o.status === s).length,
    })
  );

  const exportCsv = () => {
    const csv = [
      "Order,Total,Status,Date",
      ...filtered.map((o) => `${o.order_number},${o.total_inr},${o.status},${o.created_at}`),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `sunday-fit-analytics-${range}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-indigo-600 font-semibold">
            Analytics
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium">
            Store Performance
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-[#E4DDD0] bg-white p-1">
            {(["7d", "30d", "90d"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-lg px-3 py-1 text-xs font-medium uppercase ${
                  range === r ? "bg-indigo-600 text-white" : "text-[#4A5568]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <AdminButton variant="secondary" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </AdminButton>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-5 text-[#14213D]">
          <p className="text-xs uppercase tracking-[0.14em] text-[#4A5568]">Revenue</p>
          <p className="mt-1 font-display text-3xl font-semibold">₹{revenue.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-5 text-[#14213D]">
          <p className="text-xs uppercase tracking-[0.14em] text-[#4A5568]">Orders</p>
          <p className="mt-1 font-display text-3xl font-semibold">{filtered.length}</p>
        </div>
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-5 text-[#14213D]">
          <p className="text-xs uppercase tracking-[0.14em] text-[#4A5568]">Avg Order Value</p>
          <p className="mt-1 font-display text-3xl font-semibold">₹{aov.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#E4DDD0] bg-white p-5 text-[#14213D]">
          <p className="text-xs uppercase tracking-[0.14em] text-[#4A5568]">Cancellation Rate</p>
          <p className="mt-1 font-display text-3xl font-semibold">{cancelRate}%</p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E4DDD0] bg-white p-6 text-[#14213D]">
        <h2 className="font-display text-2xl font-medium">Order Status Breakdown</h2>
        <div className="mt-5 space-y-3">
          {statuses.map((s) => {
            const pct = filtered.length > 0 ? Math.round((s.count / filtered.length) * 100) : 0;
            return (
              <div key={s.status} className="space-y-1">
                <div className="flex justify-between text-xs capitalize">
                  <span>{s.status}</span>
                  <span className="font-semibold">{s.count} ({pct}%)</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: pct / 100 }}
                    transition={{ duration: 0.4 }}
                    style={{ transformOrigin: "left" }}
                    className="h-full w-full bg-indigo-600"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
