"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const FAQS = [
  {
    q: "How long does delivery take?",
    a: "Orders are delivered across India in 3–7 business days. Shipping is free above ₹999, otherwise ₹79.",
  },
  {
    q: "How do I return or exchange an item?",
    a: "We offer a 7-day return or exchange for unworn items with original tags intact.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept UPI, Credit & Debit Cards, Net Banking, and Cash on Delivery.",
  },
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [orderId, setOrderId] = useState("");
  const [topic, setTopic] = useState("Order Support");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (url && url !== "your-project-url") {
      const { createBrowserSupabaseClient } = await import("@/lib/supabase/client");
      await createBrowserSupabaseClient().from("messages").insert({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        order_number: orderId.trim() || null,
        topic,
        body: message.trim(),
      });
    }
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      <Header />

      <main className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36">
        <div className="mb-10 border-b border-[#E4DDD0] pb-6">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
            Get in Touch
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-normal">
            Contact Us
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Form */}
          <div className="lg:col-span-7">
            {sent ? (
              <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-8 shadow-xs">
                <h2 className="font-display text-3xl font-normal">
                  Message Received
                </h2>
                <p className="mt-2 text-sm text-[#4A5568]">
                  Thank you, {name}. Our customer care team will reply to{" "}
                  <span className="font-medium text-[#14213D]">{email}</span>{" "}
                  within 24 business hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 rounded-[6px] border border-[#14213D] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-[6px] border border-[#E4DDD0] bg-white p-6 sm:p-8 shadow-xs"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                      Order ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value)}
                      placeholder="SF-123456"
                      className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                    Topic
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] bg-white px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                  >
                    <option>Order Support</option>
                    <option>Returns &amp; Exchanges</option>
                    <option>Sizing &amp; Fit</option>
                    <option>General Inquiry</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.14em] text-[#4A5568]">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-1.5 w-full rounded-[6px] border border-[#E4DDD0] px-4 py-3 text-sm focus:border-[#14213D] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-[6px] bg-[#D95D24] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>

          {/* Right: Contact Cards & Quick Links */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-5 flex items-start gap-3.5">
              <Mail className="h-5 w-5 text-[#D95D24] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em]">Email</p>
                <p className="mt-1 text-sm text-[#4A5568]">support@sundayfit.in</p>
              </div>
            </div>

            <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-5 flex items-start gap-3.5">
              <Phone className="h-5 w-5 text-[#D95D24] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em]">Phone</p>
                <p className="mt-1 text-sm text-[#4A5568]">+91 80 4123 4567</p>
              </div>
            </div>

            <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-5 flex items-start gap-3.5">
              <MessageCircle className="h-5 w-5 text-[#D95D24] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em]">WhatsApp</p>
                <p className="mt-1 text-sm text-[#4A5568]">+91 98765 43210</p>
              </div>
            </div>

            <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-5 flex items-start gap-3.5">
              <MapPin className="h-5 w-5 text-[#D95D24] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em]">Address</p>
                <p className="mt-1 text-sm text-[#4A5568]">
                  Indiranagar, Bengaluru, Karnataka 560038
                </p>
              </div>
            </div>

            <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-5 flex items-start gap-3.5">
              <Clock className="h-5 w-5 text-[#D95D24] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em]">Hours</p>
                <p className="mt-1 text-sm text-[#4A5568]">
                  Monday – Saturday, 10:00 AM – 6:30 PM IST
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <Link
                href="/order-tracking"
                className="flex items-center justify-between rounded-[6px] border border-[#14213D] bg-white px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#14213D] hover:text-[#F5F0E6] transition-colors"
              >
                Track Order
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/shipping-returns"
                className="flex items-center justify-between rounded-[6px] border border-[#14213D] bg-white px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#14213D] hover:text-[#F5F0E6] transition-colors"
              >
                Returns
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <section className="mt-20 border-t border-[#E4DDD0] pt-12">
          <h2 className="font-display text-3xl font-normal">
            Frequently Asked Questions
          </h2>
          <div className="mt-6 border-t border-[#E4DDD0]">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="border-b border-[#E4DDD0]">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between py-4 text-left text-sm font-medium text-[#14213D]"
                  >
                    {faq.q}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm text-[#4A5568] leading-relaxed">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
