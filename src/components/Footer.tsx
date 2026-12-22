"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Globe, Share2, Mail, CreditCard, Smartphone, Banknote } from "lucide-react";

const SHOP_LINKS = [
  { label: "All Casual Wear", href: "/shop" },
  { label: "New Arrivals", href: "/shop" },
  { label: "Cart", href: "/cart" },
  { label: "About Us", href: "/about" },
];

const HELP_LINKS = [
  { label: "Size Guide", href: "/size-guide" },
  { label: "Shipping & Returns", href: "/shipping-returns" },
  { label: "Order Tracking", href: "/order-tracking" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms", href: "/terms" },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer
      id="footer"
      className="border-t border-[#E4DDD0] bg-[#14213D] text-[#F5F0E6]"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 className="font-display text-3xl sm:text-4xl font-normal">
              Sunday Fit
            </h2>
            <p className="mt-3 text-sm text-[#F5F0E6]/80 leading-relaxed">
              Sunday comfort, every day. Relaxed, well-fitting everyday clothing
              with a classic look.
            </p>
            <div className="mt-6 flex items-center gap-4 text-[#F5F0E6]/80">
              <a href="#" aria-label="Instagram" className="hover:text-[#D95D24] transition-colors">
                <Globe className="h-4.5 w-4.5" />
              </a>
              <a href="#" aria-label="Share" className="hover:text-[#D95D24] transition-colors">
                <Share2 className="h-4.5 w-4.5" />
              </a>
              <a href="#" aria-label="Email" className="hover:text-[#D95D24] transition-colors">
                <Mail className="h-4.5 w-4.5" />
              </a>
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D95D24] font-medium">
              Shop
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F5F0E6]/80">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D95D24] font-medium">
              Help
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F5F0E6]/80">
              {HELP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D95D24] font-medium">
              Newsletter
            </p>
            <p className="mt-3 text-xs text-[#F5F0E6]/75">
              New drops and seasonal notes—no spam.
            </p>
            {subscribed ? (
              <p className="mt-4 text-xs font-medium text-[#D95D24]">
                You&apos;re on the list.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 rounded-[6px] border border-[#F5F0E6]/20 bg-white/10 px-3.5 py-2.5 text-xs text-[#F5F0E6] placeholder:text-[#F5F0E6]/50 focus:border-[#D95D24] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-[6px] bg-[#D95D24] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
                >
                  Join
                </button>
              </form>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3 text-[11px] text-[#F5F0E6]/70">
              <span className="inline-flex items-center gap-1 border border-[#F5F0E6]/20 rounded-[6px] px-2.5 py-1">
                <Smartphone className="h-3.5 w-3.5" /> UPI
              </span>
              <span className="inline-flex items-center gap-1 border border-[#F5F0E6]/20 rounded-[6px] px-2.5 py-1">
                <CreditCard className="h-3.5 w-3.5" /> Cards
              </span>
              <span className="inline-flex items-center gap-1 border border-[#F5F0E6]/20 rounded-[6px] px-2.5 py-1">
                <Banknote className="h-3.5 w-3.5" /> COD
              </span>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-[#F5F0E6]/15 pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F5F0E6]/60">
          <p>© 2026 Sunday Fit. All rights reserved.</p>
          <p>Designed for Indian shoppers · Prices in ₹ (INR)</p>
        </div>
      </div>
    </footer>
  );
}
