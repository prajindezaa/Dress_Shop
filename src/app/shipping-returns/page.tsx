"use client";

import { useState } from "react";
import Link from "next/link";
import { Truck, Clock, RotateCcw, Check, X, ChevronDown } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const SUMMARY_CARDS = [
  {
    icon: Truck,
    title: "Shipping Charge",
    value: "Free above ₹999",
    sub: "Otherwise ₹79 flat across India",
  },
  {
    icon: Clock,
    title: "Delivery Time",
    value: "3–7 Business Days",
    sub: "Dispatched within 1–2 business days",
  },
  {
    icon: RotateCcw,
    title: "Return Window",
    value: "7-Day Easy Returns",
    sub: "Return or exchange unworn items",
  },
];

const RETURN_STEPS = [
  { step: "1", title: "Request", detail: "Reach out via Contact with your Order ID." },
  { step: "2", title: "Pickup", detail: "Our courier picks up the parcel from your address." },
  { step: "3", title: "Quality Check", detail: "Verified unworn with original tags intact." },
  { step: "4", title: "Refund / Exchange", detail: "Processed within 5–7 business days." },
];

const FAQS = [
  {
    q: "How do I get a refund for Cash on Delivery orders?",
    a: "For COD orders, refunds are issued via UPI or bank transfer once the returned item passes quality check.",
  },
  {
    q: "Can I exchange for a different size?",
    a: "Yes, size exchanges are free within 7 days of delivery, subject to stock availability.",
  },
];

export default function ShippingReturnsPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      <Header />

      <main className="mx-auto max-w-5xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36 space-y-16">
        <div className="border-b border-[#E4DDD0] pb-6">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
            Store Policies
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-normal">
            Shipping &amp; Returns
          </h1>
        </div>

        {/* Three Summary Cards */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {SUMMARY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-[6px] border border-[#E4DDD0] bg-white p-6 shadow-xs"
              >
                <Icon className="h-5 w-5 text-[#D95D24]" strokeWidth={1.7} />
                <p className="mt-4 text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                  {card.title}
                </p>
                <p className="mt-1 font-display text-2xl font-medium">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[#4A5568]">{card.sub}</p>
              </div>
            );
          })}
        </section>

        {/* Delivery Details */}
        <section className="rounded-[6px] border border-[#E4DDD0] bg-white p-6 sm:p-8">
          <h2 className="font-display text-2xl font-medium">Delivery Details</h2>
          <p className="mt-3 text-sm text-[#4A5568] leading-relaxed">
            Orders are shipped across India via trusted courier partners.
            Shipping is free on orders above ₹999, and ₹79 on orders below
            ₹999. Standard delivery takes 3–7 business days.
          </p>
        </section>

        {/* 1-2-3-4 Return & Exchange Flow */}
        <section>
          <h2 className="font-display text-3xl font-normal mb-6">
            Return &amp; Exchange Process
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {RETURN_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-[6px] border border-[#E4DDD0] bg-white p-5"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#14213D] text-xs font-semibold text-[#F5F0E6]">
                  {s.step}
                </span>
                <h3 className="mt-3 font-display text-xl font-medium">
                  {s.title}
                </h3>
                <p className="mt-1 text-xs text-[#4A5568] leading-relaxed">
                  {s.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* What Can & Cannot Be Returned */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-6">
            <h3 className="font-display text-2xl font-medium">Eligible for Return</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4A5568]">
              <li className="flex items-start gap-2">
                <Check className="h-4 w-4 text-[#D95D24] shrink-0 mt-0.5" />
                <span>Unworn, unwashed items with original tags intact</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-4 w-4 text-[#D95D24] shrink-0 mt-0.5" />
                <span>Requested within 7 days of delivery</span>
              </li>
            </ul>
          </div>

          <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-6">
            <h3 className="font-display text-2xl font-medium">Not Eligible</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#4A5568]">
              <li className="flex items-start gap-2">
                <X className="h-4 w-4 text-[#14213D] shrink-0 mt-0.5" />
                <span>Items without original tags or packaging</span>
              </li>
              <li className="flex items-start gap-2">
                <X className="h-4 w-4 text-[#14213D] shrink-0 mt-0.5" />
                <span>Worn, washed, or altered garments</span>
              </li>
            </ul>
          </div>
        </section>

        {/* Refunds & Damaged Item Help */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-6">
            <h3 className="font-display text-2xl font-medium">Refunds</h3>
            <p className="mt-2 text-sm text-[#4A5568] leading-relaxed">
              Prepaid orders are refunded to the original payment method within
              5–7 business days after quality check.
            </p>
          </div>
          <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-6">
            <h3 className="font-display text-2xl font-medium">Damaged Item?</h3>
            <p className="mt-2 text-sm text-[#4A5568] leading-relaxed">
              If your parcel arrives damaged or incorrect, contact us within 48
              hours with a photo and we&apos;ll arrange an immediate replacement.
            </p>
          </div>
        </section>

        {/* FAQ & Contact Button */}
        <section className="border-t border-[#E4DDD0] pt-10">
          <h2 className="font-display text-3xl font-normal">Quick Answers</h2>
          <div className="mt-4 border-t border-[#E4DDD0]">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="border-b border-[#E4DDD0]">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between py-4 text-left text-sm font-medium"
                  >
                    {faq.q}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm text-[#4A5568]">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8">
            <Link
              href="/contact"
              className="inline-block rounded-[6px] bg-[#D95D24] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white"
            >
              Contact Support
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
