"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, CheckCircle2, Circle } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AdminBadge, AdminButton, AdminToast } from "@/components/admin/ui";

interface OrderItem {
  id: string;
  product_name: string;
  size: string;
  color: string;
  quantity: number;
  unit_price_inr: number;
}

interface OrderDetail {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  shipping_address: string;
  city: string;
  pincode: string;
  payment_method: string;
  subtotal_inr: number;
  shipping_inr: number;
  total_inr: number;
  status: string;
  created_at: string;
  order_items: OrderItem[];
}

const FLOW = ["placed", "confirmed", "packed", "shipped", "delivered"];

export function AdminOrderDetailClient({ order: initial }: { order: OrderDetail }) {
  const [order, setOrder] = useState(initial);
  const [note, setNote] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const currentIdx = FLOW.indexOf(order.status);
  const nextStatus = currentIdx >= 0 && currentIdx < FLOW.length - 1 ? FLOW[currentIdx + 1] : null;

  const moveNext = async () => {
    if (!nextStatus) return;
    setOrder((o) => ({ ...o, status: nextStatus }));
    const supabase = createBrowserSupabaseClient();
    await supabase.from("orders").update({ status: nextStatus }).eq("id", order.id);
    await supabase.from("order_status_history").insert({
      order_id: order.id,
      status: nextStatus,
      note: note.trim() || `Moved to ${nextStatus}`,
    });
    showToast(`Order moved to ${nextStatus}`);
  };

  const handleCancel = async () => {
    if (!cancelReason.trim()) {
      showToast("Enter a cancellation reason first.");
      return;
    }
    setOrder((o) => ({ ...o, status: "cancelled" }));
    const supabase = createBrowserSupabaseClient();
    await supabase.from("orders").update({ status: "cancelled" }).eq("id", order.id);
    await supabase.from("order_status_history").insert({
      order_id: order.id,
      status: "cancelled",
      note: cancelReason.trim(),
    });
    showToast("Order cancelled");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5568]">
          <ArrowLeft className="h-4 w-4" /> Back to Orders
        </Link>
        <AdminButton variant="secondary" onClick={() => window.print()}>
          <Printer className="h-3.5 w-3.5" /> Print Invoice / Packing Slip
        </AdminButton>
      </div>

      {/* Header */}
      <div className="rounded-2xl border border-[#E4DDD0] bg-white p-6 text-[#14213D] shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#4A5568]">Order</p>
            <h1 className="font-display text-3xl font-medium">{order.order_number}</h1>
          </div>
          <AdminBadge tone={order.status === "cancelled" ? "danger" : "violet"}>
            {order.status}
          </AdminBadge>
        </div>

        {/* Timeline */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {FLOW.map((step, idx) => {
            const done = currentIdx >= idx;
            return (
              <div key={step} className="flex items-center gap-2 text-xs capitalize">
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-[#E4DDD0] shrink-0" />
                )}
                <span className={done ? "font-semibold" : "text-[#4A5568]"}>{step}</span>
              </div>
            );
          })}
        </div>

        {nextStatus && order.status !== "cancelled" && (
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E4DDD0] pt-4 print:hidden">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional internal / tracking note..."
              className="flex-1 min-w-[200px] rounded-xl border border-[#E4DDD0] px-3 py-2 text-xs"
            />
            <AdminButton onClick={moveNext}>Move to {nextStatus}</AdminButton>
          </div>
        )}
      </div>

      {/* Customer & Items */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-[#E4DDD0] bg-white p-6 text-[#14213D] space-y-3 text-sm">
          <h2 className="font-display text-2xl font-medium">Customer &amp; Shipping</h2>
          <p className="font-semibold">{order.customer_name}</p>
          <p className="text-[#4A5568]">{order.customer_phone} · {order.customer_email}</p>
          <div className="flex flex-wrap gap-2 pt-1 print:hidden">
            <a
              href={`tel:${order.customer_phone}`}
              className="rounded-lg border border-[#E4DDD0] px-3 py-1 text-xs font-medium hover:bg-slate-50"
            >
              Call
            </a>
            <a
              href={`https://wa.me/91${order.customer_phone.replace(/\D/g, "")}?text=${encodeURIComponent(
                `Hi ${order.customer_name}, your Sunday Fit order ${order.order_number} is currently ${order.status}.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:opacity-90"
            >
              WhatsApp
            </a>
          </div>
          <p className="text-[#4A5568]">{order.shipping_address}, {order.city} — {order.pincode}</p>
          <p className="text-xs uppercase tracking-[0.12em] text-[#4A5568] pt-2">
            Payment: <span className="font-semibold text-[#14213D]">{order.payment_method}</span>
          </p>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#E4DDD0] bg-white p-6 text-[#14213D]">
          <h2 className="font-display text-2xl font-medium mb-4">Items</h2>
          <div className="space-y-3">
            {order.order_items.map((item) => (
              <div key={item.id} className="flex items-center justify-between border-b border-[#E4DDD0] pb-3 text-sm">
                <div>
                  <p className="font-medium">{item.product_name}</p>
                  <p className="text-xs text-[#4A5568]">{item.color} · Size {item.size} · Qty {item.quantity}</p>
                </div>
                <span className="font-semibold">₹{(item.unit_price_inr * item.quantity).toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>₹{order.total_inr.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>

      {/* Cancel Order */}
      {order.status !== "cancelled" && (
        <div className="rounded-2xl border border-rose-200 bg-white p-6 text-[#14213D] print:hidden">
          <h2 className="font-display text-xl font-medium text-rose-700">Cancel Order</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Reason for cancellation..."
              className="flex-1 min-w-[200px] rounded-xl border border-[#E4DDD0] px-3 py-2 text-xs"
            />
            <AdminButton variant="danger" onClick={handleCancel}>
              Cancel Order
            </AdminButton>
          </div>
        </div>
      )}

      <AdminToast message={toast} />
    </div>
  );
}
