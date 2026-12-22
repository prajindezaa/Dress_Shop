"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Minus,
  Plus,
  Trash2,
  Heart,
  CreditCard,
  Smartphone,
  Banknote,
  RotateCcw,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useCart, type CartItem } from "@/components/CartContext";
import { PRODUCTS } from "@/data/catalog";

const FREE_SHIPPING_THRESHOLD = 999;

export default function CartPage() {
  const { items, addItem, updateQty, removeItem, subtotal } = useCart();
  const [coupon, setCoupon] = useState("");
  const [discountPct, setDiscountPct] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const [lastRemoved, setLastRemoved] = useState<CartItem | null>(null);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const discountAmt = Math.round((subtotal * discountPct) / 100);
  const afterDiscount = Math.max(0, subtotal - discountAmt);
  const shipping =
    subtotal === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : 79;
  const total = afterDiscount + shipping;

  const handleRemove = (item: CartItem) => {
    setLastRemoved(item);
    removeItem(item.product.id, item.size);
  };

  const handleUndo = () => {
    if (!lastRemoved) return;
    for (let i = 0; i < lastRemoved.quantity; i++) {
      addItem(lastRemoved.product, lastRemoved.size, lastRemoved.color);
    }
    setLastRemoved(null);
  };

  const handleApplyCoupon = (e: FormEvent) => {
    e.preventDefault();
    if (coupon.trim().toUpperCase() === "SUNDAY10") {
      setDiscountPct(10);
      setCouponMsg("10% off applied (SUNDAY10).");
    } else {
      setDiscountPct(0);
      setCouponMsg("Try code SUNDAY10 for 10% off.");
    }
  };

  const suggestions = PRODUCTS.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      <Header />

      <main className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36">
        <div className="mb-8 border-b border-[#E4DDD0] pb-6">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
            Shopping Bag
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-normal">
            Your Cart
          </h1>
        </div>

        {lastRemoved && (
          <div className="mb-6 flex items-center justify-between rounded-[6px] border border-[#E4DDD0] bg-white px-4 py-3 text-xs">
            <span>
              Removed <strong>{lastRemoved.product.name}</strong> from your bag.
            </span>
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 font-semibold text-[#D95D24] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Undo
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-12 text-center shadow-xs">
            <h2 className="font-display text-3xl font-normal">
              Your bag is empty
            </h2>
            <p className="mt-2 text-sm text-[#4A5568]">
              Looks like you haven&apos;t added anything yet. Explore our
              relaxed everyday essentials.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block rounded-[6px] bg-[#D95D24] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white"
            >
              Shop Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-6">
              {/* Free Shipping Progress */}
              <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-4">
                <p className="text-xs text-[#14213D]">
                  {remaining === 0 ? (
                    <span className="font-medium text-[#D95D24]">
                      You&apos;ve unlocked free shipping across India.
                    </span>
                  ) : (
                    <>
                      Add{" "}
                      <span className="font-semibold">
                        ₹{remaining.toLocaleString("en-IN")}
                      </span>{" "}
                      more for free shipping (otherwise ₹79).
                    </>
                  )}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4DDD0]">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: progress / 100 }}
                    transition={{ duration: 0.35 }}
                    style={{ transformOrigin: "left" }}
                    className="h-full w-full bg-[#D95D24]"
                  />
                </div>
              </div>

              {/* Item Rows */}
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.size}`}
                  className="flex gap-5 rounded-[6px] border border-[#E4DDD0] bg-white p-4"
                >
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-[6px] border border-[#E4DDD0]"
                  >
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/product/${item.product.slug}`}
                          className="font-display text-2xl font-medium hover:underline"
                        >
                          {item.product.name}
                        </Link>
                        <p className="mt-1 text-xs text-[#4A5568]">
                          {item.color} · Size {item.size}
                        </p>
                      </div>
                      <p className="text-base font-semibold shrink-0">
                        ₹
                        {(
                          item.product.priceInr * item.quantity
                        ).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center rounded-[6px] border border-[#E4DDD0]">
                        <button
                          type="button"
                          onClick={() => updateQty(item.product.id, item.size, -1)}
                          aria-label="Decrease quantity"
                          className="p-2 hover:bg-[#F5F0E6]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-4 text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.product.id, item.size, 1)}
                          aria-label="Increase quantity"
                          className="p-2 hover:bg-[#F5F0E6]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-[#4A5568]">
                        <button
                          type="button"
                          onClick={() => handleRemove(item)}
                          className="inline-flex items-center gap-1 hover:text-[#14213D]"
                        >
                          <Heart className="h-3.5 w-3.5" />
                          Move to Wishlist
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(item)}
                          className="inline-flex items-center gap-1 hover:text-[#D95D24]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Sticky Order Summary */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 rounded-[6px] border border-[#E4DDD0] bg-white p-6 shadow-xs">
                <h2 className="font-display text-2xl font-medium">
                  Order Summary
                </h2>

                <form onSubmit={handleApplyCoupon} className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="Coupon code (SUNDAY10)"
                    className="flex-1 rounded-[6px] border border-[#E4DDD0] px-3 py-2 text-xs focus:border-[#14213D] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-[6px] border border-[#14213D] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em]"
                  >
                    Apply
                  </button>
                </form>
                {couponMsg && (
                  <p className="mt-1.5 text-[11px] text-[#D95D24]">{couponMsg}</p>
                )}

                <div className="mt-5 space-y-2.5 border-b border-[#E4DDD0] pb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#4A5568]">Subtotal</span>
                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  {discountAmt > 0 && (
                    <div className="flex justify-between text-[#D95D24] font-medium">
                      <span>Coupon Savings</span>
                      <span>−₹{discountAmt.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#4A5568]">Shipping</span>
                    <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
                  </div>
                </div>

                <div className="mt-4 flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>

                <Link
                  href="/checkout"
                  className="mt-6 block w-full rounded-[6px] bg-[#D95D24] py-3.5 text-center text-xs font-semibold uppercase tracking-[0.18em] text-white"
                >
                  Proceed to Checkout
                </Link>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#4A5568]">
                  <span className="inline-flex items-center gap-1">
                    <Smartphone className="h-3.5 w-3.5" /> UPI
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <CreditCard className="h-3.5 w-3.5" /> Cards
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Banknote className="h-3.5 w-3.5" /> COD
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* You May Also Like */}
        <section className="mt-20 border-t border-[#E4DDD0] pt-12">
          <h2 className="font-display text-3xl font-normal">
            You May Also Like
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {suggestions.map((item) => (
              <Link key={item.id} href={`/product/${item.slug}`} className="group">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] border border-[#E4DDD0] bg-white">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-2.5 flex items-start justify-between gap-2">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-sm font-semibold shrink-0">
                    ₹{item.priceInr.toLocaleString("en-IN")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
