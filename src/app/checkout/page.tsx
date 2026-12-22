"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import {
  CheckCircle2,
  ChevronDown,
  Lock,
  Smartphone,
  CreditCard,
  Building2,
  Banknote,
  AlertCircle,
} from "lucide-react";
import { useCart } from "@/components/CartContext";
import { LOGO_IMAGE } from "@/data/catalog";

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  pincode?: string;
}

const PAYMENT_OPTIONS = [
  { id: "upi", label: "UPI", sub: "GPay, PhonePe, Paytm", icon: Smartphone },
  { id: "card", label: "Card", sub: "Credit & Debit Cards", icon: CreditCard },
  { id: "netbanking", label: "Net Banking", sub: "All major Indian banks", icon: Building2 },
  { id: "cod", label: "Cash on Delivery", sub: "Pay when delivered", icon: Banknote },
] as const;

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [payment, setPayment] = useState<"upi" | "card" | "netbanking" | "cod">("cod");
  const [errors, setErrors] = useState<FormErrors>({});
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "failed" | "success">("idle");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const total = subtotal + shipping;

  const validate = (): boolean => {
    const next: FormErrors = {};
    const cleanPhone = phone.replace(/[\s\-()]/g, "").replace(/^(\+91|91|0)/, "");
    if (name.trim().length < 2) next.name = "Please enter your full name.";
    if (!/^[6-9]\d{9}$/.test(cleanPhone))
      next.phone = "Enter a valid 10-digit Indian mobile number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = "Enter a valid email address.";
    if (address.trim().length < 5)
      next.address = "Enter your complete street address.";
    if (city.trim().length < 2) next.city = "Enter your city.";
    if (!/^\d{6}$/.test(pincode.trim()))
      next.pincode = "Enter a valid 6-digit PIN code.";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const processOrder = async () => {
    setStatus("loading");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim(),
          city: city.trim(),
          pincode: pincode.trim(),
          paymentMethod: payment === "netbanking" ? "card" : payment,
          items: items.map((i) => ({
            slug: i.product.slug,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("failed");
        return;
      }
      setOrderNumber(data.order_number);
      setStatus("success");
      clearCart();
    } catch {
      setStatus("failed");
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setStatus("failed");
      return;
    }
    if (!validate()) {
      const firstErr = document.querySelector("[data-error='true']");
      firstErr?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    processOrder();
  };

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      {/* Distraction-Free Header */}
      <header className="border-b border-[#E4DDD0] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="relative h-8 w-8 overflow-hidden rounded-full border border-[#E4DDD0]">
              <Image src={LOGO_IMAGE} alt="Sunday Fit" fill sizes="32px" className="object-cover" />
            </div>
            <span className="font-display text-xl font-semibold">Sunday Fit</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#4A5568]">
            <Lock className="h-3.5 w-3.5 text-[#D95D24]" />
            Secure Checkout
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        {status === "success" && orderNumber ? (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-xl rounded-[6px] border border-[#E4DDD0] bg-white p-8 sm:p-12 text-center shadow-xs"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#D95D24] text-white">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <p className="mt-6 text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
              Order Confirmed
            </p>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-normal">
              Thank you, {name.split(" ")[0] || "Friend"}
            </h1>
            <p className="mt-4 text-sm text-[#4A5568]">
              Your Order ID is{" "}
              <span className="font-semibold text-[#14213D]">{orderNumber}</span>.
              Delivery in 3–7 business days.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/order-tracking"
                className="w-full sm:w-auto rounded-[6px] bg-[#D95D24] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white"
              >
                Track Order
              </Link>
              <Link
                href="/shop"
                className="w-full sm:w-auto rounded-[6px] border border-[#14213D] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#14213D]"
              >
                Continue Shopping
              </Link>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Steps */}
            <div className="mb-8 flex items-center gap-4 text-xs uppercase tracking-[0.16em]">
              <span className="font-semibold text-[#14213D]">1. Contact</span>
              <span className="text-[#E4DDD0]">/</span>
              <span className="font-semibold text-[#14213D]">2. Address</span>
              <span className="text-[#E4DDD0]">/</span>
              <span className="font-semibold text-[#D95D24]">3. Payment</span>
            </div>

            {/* Collapsible Order Summary on Mobile */}
            <div className="lg:hidden mb-6 rounded-[6px] border border-[#E4DDD0] bg-white">
              <button
                type="button"
                onClick={() => setSummaryOpen((o) => !o)}
                className="flex w-full items-center justify-between px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.14em]"
              >
                <span>Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span className="flex items-center gap-2">
                  ₹{total.toLocaleString("en-IN")}
                  <ChevronDown className={`h-4 w-4 transition-transform ${summaryOpen ? "rotate-180" : ""}`} />
                </span>
              </button>
              {summaryOpen && (
                <div className="border-t border-[#E4DDD0] px-4 py-3 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#4A5568]">Subtotal</span>
                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4A5568]">Shipping</span>
                    <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
                  </div>
                </div>
              )}
            </div>

            {status === "failed" && (
              <div className="mb-6 flex items-center justify-between rounded-[6px] border border-[#D95D24] bg-white p-4 text-xs">
                <span className="inline-flex items-center gap-2 text-[#D95D24] font-medium">
                  <AlertCircle className="h-4 w-4" />
                  Payment could not be completed. Please try again.
                </span>
                <button
                  type="button"
                  onClick={processOrder}
                  className="rounded-[6px] bg-[#D95D24] px-4 py-1.5 font-semibold text-white"
                >
                  Retry
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-6">
                <section className="rounded-[6px] border border-[#E4DDD0] bg-white p-6 space-y-4">
                  <h2 className="font-display text-2xl font-medium">1. Contact</h2>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                      Full Name
                    </label>
                    <input
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                    />
                    {errors.name && <p className="mt-1 text-xs text-[#D95D24]">{errors.name}</p>}
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                      />
                      {errors.phone && <p className="mt-1 text-xs text-[#D95D24]">{errors.phone}</p>}
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                        Email
                      </label>
                      <input
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="aarav@example.com"
                        className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                      />
                      {errors.email && <p className="mt-1 text-xs text-[#D95D24]">{errors.email}</p>}
                    </div>
                  </div>
                </section>

                <section className="rounded-[6px] border border-[#E4DDD0] bg-white p-6 space-y-4">
                  <h2 className="font-display text-2xl font-medium">2. Address</h2>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                      Street Address
                    </label>
                    <input
                      type="text"
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Flat 4B, Indiranagar 100ft Road"
                      className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                    />
                    {errors.address && <p className="mt-1 text-xs text-[#D95D24]">{errors.address}</p>}
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                        City
                      </label>
                      <input
                        type="text"
                        autoComplete="address-level2"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Bengaluru"
                        className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                      />
                      {errors.city && <p className="mt-1 text-xs text-[#D95D24]">{errors.city}</p>}
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                        PIN Code
                      </label>
                      <input
                        type="text"
                        autoComplete="postal-code"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="560038"
                        className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                      />
                      {errors.pincode && <p className="mt-1 text-xs text-[#D95D24]">{errors.pincode}</p>}
                    </div>
                  </div>
                </section>

                <section className="rounded-[6px] border border-[#E4DDD0] bg-white p-6">
                  <h2 className="font-display text-2xl font-medium mb-4">3. Payment</h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const active = payment === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPayment(opt.id)}
                          className={`flex items-start gap-3 rounded-[6px] border p-3.5 text-left transition-colors ${
                            active
                              ? "border-[#14213D] bg-[#14213D] text-[#F5F0E6]"
                              : "border-[#E4DDD0] bg-white text-[#14213D] hover:border-[#14213D]"
                          }`}
                        >
                          <Icon className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.12em]">
                              {opt.label}
                            </p>
                            <p className={`text-[11px] mt-0.5 ${active ? "text-[#F5F0E6]/75" : "text-[#4A5568]"}`}>
                              {opt.sub}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>

              <div className="lg:col-span-5">
                <div className="sticky top-8 rounded-[6px] border border-[#E4DDD0] bg-white p-6 shadow-xs">
                  <h2 className="font-display text-2xl font-medium">Order Summary</h2>
                  <div className="mt-4 space-y-2.5 border-b border-[#E4DDD0] pb-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#4A5568]">
                        Items ({items.reduce((s, i) => s + i.quantity, 0)})
                      </span>
                      <span>₹{subtotal.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#4A5568]">Shipping</span>
                      <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-between text-base font-semibold">
                    <span>Total</span>
                    <span>₹{total.toLocaleString("en-IN")}</span>
                  </div>

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="mt-6 w-full rounded-[6px] bg-[#D95D24] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                  >
                    {status === "loading"
                      ? "Processing..."
                      : `Place Order · ₹${total.toLocaleString("en-IN")}`}
                  </button>

                  {Object.keys(errors).length > 0 && (
                    <p className="mt-3 text-center text-xs font-medium text-[#D95D24]">
                      Please check the highlighted fields above.
                    </p>
                  )}

                  <p className="mt-4 text-center text-[11px] text-[#4A5568]">
                    Free shipping above ₹999 · 7-day easy returns · Encrypted checkout
                  </p>
                </div>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
