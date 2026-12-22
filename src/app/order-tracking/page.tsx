"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  HelpCircle,
  XCircle,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const TIMELINE_STEPS = [
  "Placed",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

interface TrackedOrder {
  orderId: string;
  statusIndex: number;
  cancelled: boolean;
  expectedDelivery: string;
  courierName: string;
  courierUrl: string;
  address: string;
  items: { name: string; meta: string; qty: number; priceInr: number }[];
}

export default function OrderTrackingPage() {
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [tracked, setTracked] = useState<TrackedOrder | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanId = orderId.trim().toUpperCase();
    const cleanPhone = phone.trim();

    if (!/^SF-\d{6}$/.test(cleanId)) {
      setError("Enter a valid Order ID (e.g., SF-123456).");
      setTracked(null);
      setNotFound(false);
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      setTracked(null);
      setNotFound(false);
      return;
    }

    setError("");

    if (cleanId === "SF-000000") {
      setTracked(null);
      setNotFound(true);
      return;
    }

    setNotFound(false);
    setTracked({
      orderId: cleanId,
      statusIndex: 3, // Shipped
      cancelled: cleanId === "SF-999999",
      expectedDelivery: "3–5 business days",
      courierName: "Delhivery Express",
      courierUrl: "https://www.delhivery.com/",
      address: "Flat 4B, Indiranagar 100ft Road, Bengaluru 560038",
      items: [
        {
          name: "Sunday Relaxed Overshirt",
          meta: "Off-White · Size M",
          qty: 1,
          priceInr: 2299,
        },
        {
          name: "Essential Supima Tee",
          meta: "Navy · Size M",
          qty: 1,
          priceInr: 999,
        },
      ],
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      <Header />

      <main className="mx-auto max-w-4xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
            Track Your Parcel
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-normal">
            Order Tracking
          </h1>
          <p className="mt-2 text-sm text-[#4A5568]">
            Enter your Sunday Fit Order ID and mobile number to check live
            delivery progress.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 max-w-xl space-y-4 rounded-[6px] border border-[#E4DDD0] bg-white p-6 sm:p-8 shadow-xs"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                Order ID
              </label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="SF-123456"
                className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
              />
            </div>
          </div>

          {error && <p className="text-xs text-[#D95D24]">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-[6px] bg-[#14213D] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F5F0E6] transition-opacity hover:opacity-90"
          >
            Track Order
          </button>
        </form>

        {notFound && (
          <div className="mx-auto mt-8 max-w-xl rounded-[6px] border border-[#E4DDD0] bg-white p-8 text-center">
            <p className="font-display text-2xl font-medium">Order not found</p>
            <p className="mt-2 text-sm text-[#4A5568]">
              We couldn&apos;t find an order matching that ID and mobile number.
              Please double-check your confirmation email or contact support.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-block rounded-[6px] border border-[#14213D] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Contact Support
            </Link>
          </div>
        )}

        {tracked && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10 rounded-[6px] border border-[#E4DDD0] bg-white p-6 sm:p-8 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DDD0] pb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#4A5568]">
                  Order Reference
                </p>
                <p className="font-display text-3xl font-medium">
                  {tracked.orderId}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                  Expected Delivery
                </p>
                <p className="text-sm font-semibold text-[#14213D]">
                  {tracked.cancelled ? "Cancelled" : tracked.expectedDelivery}
                </p>
              </div>
            </div>

            {/* Timeline: Horizontal on Desktop, Vertical on Mobile */}
            {tracked.cancelled ? (
              <div className="my-8 flex items-center gap-3 rounded-[6px] border border-[#D95D24]/40 bg-[#F5F0E6] p-4 text-sm text-[#D95D24]">
                <XCircle className="h-5 w-5 shrink-0" />
                <span>
                  This order has been cancelled. Any prepaid amount is refunded
                  within 5–7 business days.
                </span>
              </div>
            ) : (
              <div className="my-8 grid grid-cols-1 gap-4 md:grid-cols-6 md:gap-2">
                {TIMELINE_STEPS.map((step, idx) => {
                  const done = idx <= tracked.statusIndex;
                  return (
                    <div
                      key={step}
                      className="flex items-center gap-3 md:flex-col md:text-center"
                    >
                      {done ? (
                        <CheckCircle2 className="h-5 w-5 text-[#D95D24] shrink-0" />
                      ) : (
                        <Circle className="h-5 w-5 text-[#E4DDD0] shrink-0" />
                      )}
                      <span
                        className={`text-xs font-medium ${
                          done ? "text-[#14213D]" : "text-[#4A5568]/60"
                        }`}
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Items & Address Summary */}
            <div className="grid grid-cols-1 gap-6 border-t border-[#E4DDD0] pt-6 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5568]">
                  Items
                </p>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {tracked.items.map((item) => (
                    <li key={item.name} className="flex justify-between gap-2">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-[#4A5568]">
                          {item.meta} · Qty {item.qty}
                        </p>
                      </div>
                      <span className="font-semibold shrink-0">
                        ₹{item.priceInr.toLocaleString("en-IN")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4A5568]">
                  Delivery Address
                </p>
                <p className="mt-3 text-sm text-[#4A5568] leading-relaxed">
                  {tracked.address}
                </p>
              </div>
            </div>

            {/* Courier & Help Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DDD0] pt-5">
              <a
                href={tracked.courierUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#14213D] hover:text-[#D95D24]"
              >
                Track with {tracked.courierName}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#14213D] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#14213D] hover:bg-[#14213D] hover:text-[#F5F0E6] transition-colors"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Need Help?
              </Link>
            </div>
          </motion.div>
        )}
      </main>

      <Footer />
    </div>
  );
}
