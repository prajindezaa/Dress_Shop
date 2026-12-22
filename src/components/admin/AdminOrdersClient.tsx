"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AdminBadge, AdminButton } from "@/components/admin/ui";

export interface AdminOrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  total_inr: number;
  status: string;
  payment_method: string;
  created_at: string;
}

const STATUS_LABEL: Record<string, string> = {
  placed: "New",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
};

const STATUS_TONE: Record<string, "violet" | "warning" | "success" | "danger" | "neutral"> = {
  placed: "violet",
  confirmed: "neutral",
  packed: "warning",
  shipped: "warning",
  delivered: "success",
  cancelled: "danger",
  returned: "danger",
};

const PAGE_SIZE = 10;

export function AdminOrdersClient({ initialOrders }: { initialOrders: AdminOrderRow[] }) {
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "total-desc">("newest");
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState("confirmed");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!url || url === "your-project-url") return;
    const supabase = createBrowserSupabaseClient();
    supabase
      .from("orders")
      .select("id, order_number, customer_name, customer_phone, total_inr, status, payment_method, created_at")
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data }) => {
        if (data) setOrders(data);
      });
    const ch = supabase
      .channel("admin-orders-list")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (payload) => {
        if (payload.eventType === "INSERT") {
          setOrders((prev) => [payload.new as AdminOrderRow, ...prev]);
        } else if (payload.eventType === "UPDATE") {
          const updated = payload.new as AdminOrderRow;
          setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
        }
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (paymentFilter !== "all" && o.payment_method !== paymentFilter) return false;
      if (
        q &&
        !o.order_number.toLowerCase().includes(q) &&
        !o.customer_name.toLowerCase().includes(q) &&
        !o.customer_phone.includes(q)
      ) {
        return false;
      }
      return true;
    });
    if (sortBy === "total-desc") {
      return [...list].sort((a, b) => b.total_inr - a.total_inr);
    }
    return list;
  }, [orders, search, statusFilter, paymentFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const applyBulkStatus = async () => {
    if (selected.length === 0) return;
    setOrders((prev) => prev.map((o) => (selected.includes(o.id) ? { ...o, status: bulkStatus } : o)));
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (url && url !== "your-project-url") {
      await createBrowserSupabaseClient().from("orders").update({ status: bulkStatus }).in("id", selected);
    }
    setSelected([]);
  };

  const exportCsv = () => {
    const csv = [
      "Order,Customer,Phone,Payment,Total,Status",
      ...filtered.map((o) => `${o.order_number},${o.customer_name},${o.customer_phone},${o.payment_method},${o.total_inr},${o.status}`),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sunday-fit-orders.csv";
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-orange-600 font-semibold">Orders</p>
          <h1 className="mt-1 font-display text-3xl font-medium">Order Management ({filtered.length})</h1>
        </div>
        <AdminButton variant="secondary" onClick={exportCsv}>
          <Download className="h-3.5 w-3.5" /> Export CSV
        </AdminButton>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E4DDD0] bg-white p-4 text-[#14213D]">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A5568]" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search order #, name, phone..."
            className="w-full rounded-xl border border-[#E4DDD0] pl-9 pr-3 py-2 text-sm focus:border-[#7C3AED] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E4DDD0] bg-white px-3 py-2 text-xs"
        >
          <option value="all">All Statuses</option>
          {Object.entries(STATUS_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select
          value={paymentFilter}
          onChange={(e) => {
            setPaymentFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E4DDD0] bg-white px-3 py-2 text-xs"
        >
          <option value="all">All Payments</option>
          <option value="cod">COD</option>
          <option value="upi">UPI</option>
          <option value="card">Card</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "newest" | "total-desc")}
          className="rounded-xl border border-[#E4DDD0] bg-white px-3 py-2 text-xs"
        >
          <option value="newest">Newest First</option>
          <option value="total-desc">Highest Total</option>
        </select>
      </div>

      {/* Bulk Action Bar */}
      {selected.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#14213D] px-4 py-3 text-xs text-white">
          <span>{selected.length} selected</span>
          <div className="flex items-center gap-2">
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              className="rounded-lg bg-white/10 px-2.5 py-1.5 text-xs text-white"
            >
              {Object.entries(STATUS_LABEL).map(([k, v]) => (
                <option key={k} value={k} className="text-[#14213D]">{v}</option>
              ))}
            </select>
            <AdminButton onClick={applyBulkStatus}>Update Status</AdminButton>
          </div>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl border border-[#E4DDD0] bg-white text-[#14213D] shadow-xs overflow-hidden">
        {paged.length === 0 ? (
          <p className="p-8 text-sm text-[#4A5568]">No matching orders found.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-[0.14em]">
              <tr>
                <th className="px-4 py-3 w-10" />
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {paged.map((o) => (
                <tr key={o.id} className="border-t border-[#E4DDD0] hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(o.id)}
                      onChange={() => toggleSelect(o.id)}
                      className="accent-[#D95D24]"
                    />
                  </td>
                  <td className="px-4 py-3 font-semibold">{o.order_number}</td>
                  <td className="px-4 py-3">
                    <p>{o.customer_name}</p>
                    <p className="text-xs text-[#4A5568]">{o.customer_phone}</p>
                  </td>
                  <td className="px-4 py-3 uppercase text-xs">{o.payment_method}</td>
                  <td className="px-4 py-3 font-semibold">₹{o.total_inr.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">
                    <AdminBadge tone={STATUS_TONE[o.status] ?? "neutral"}>
                      {STATUS_LABEL[o.status] ?? o.status}
                    </AdminBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/orders/${o.id}`} className="text-xs font-semibold text-[#D95D24] hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {paged.map((o) => (
          <Link
            key={o.id}
            href={`/admin/orders/${o.id}`}
            className="block rounded-2xl border border-[#E4DDD0] bg-white p-4 text-[#14213D] shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold">{o.order_number}</span>
              <AdminBadge tone={STATUS_TONE[o.status] ?? "neutral"}>
                {STATUS_LABEL[o.status] ?? o.status}
              </AdminBadge>
            </div>
            <p className="mt-1 text-sm">{o.customer_name}</p>
            <div className="mt-2 flex items-center justify-between text-xs text-[#4A5568]">
              <span className="uppercase">{o.payment_method}</span>
              <span className="text-sm font-semibold text-[#14213D]">
                ₹{o.total_inr.toLocaleString("en-IN")}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-[#E4DDD0] bg-white p-2 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-[#E4DDD0] bg-white p-2 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
