"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from "@/components/CartContext";

const FREE_SHIPPING_THRESHOLD = 999;

export function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQty, removeItem, subtotal } =
    useCart();

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-[#111111]/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Shopping Bag"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#E3DFD6] bg-[#F7F5F0]"
          >
            <div className="flex items-center justify-between border-b border-[#E3DFD6] px-6 py-5">
              <h2 className="font-display text-2xl font-medium text-[#111111]">
                Your Bag
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close bag"
                className="p-1.5 text-[#111111] hover:opacity-70"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Delivery Progress Bar */}
            <div className="border-b border-[#E3DFD6] bg-[#EFECE5] px-6 py-3.5">
              <p className="text-xs text-[#111111]">
                {remaining === 0 ? (
                  <span className="font-medium text-[#D94E28]">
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
              <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#E3DFD6]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: progress / 100 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  style={{ transformOrigin: "left" }}
                  className="h-full w-full bg-[#D94E28]"
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-display text-2xl text-[#111111]">
                    Your bag is empty
                  </p>
                  <p className="mt-2 text-xs text-[#5A5751]">
                    Explore relaxed everyday essentials in our catalog.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-6 bg-[#111111] px-6 py-3 text-xs uppercase tracking-[0.18em] text-[#F7F5F0]"
                  >
                    Shop Collection
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {items.map((item) => (
                    <div
                      key={`${item.product.id}-${item.size}`}
                      className="flex gap-4 border-b border-[#E3DFD6] pb-5"
                    >
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-[#E3DFD6]">
                        <Image
                          src={item.product.image}
                          alt={item.product.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-sm font-medium text-[#111111] truncate">
                              {item.product.name}
                            </h3>
                            <p className="mt-0.5 text-xs text-[#5A5751]">
                              {item.color} · Size {item.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              removeItem(item.product.id, item.size)
                            }
                            aria-label="Remove item"
                            className="text-[#5A5751] hover:text-[#111111]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center border border-[#E3DFD6]">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                updateQty(item.product.id, item.size, -1)
                              }
                              className="p-1.5 text-[#111111] hover:bg-[#E3DFD6]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 text-xs font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                updateQty(item.product.id, item.size, 1)
                              }
                              className="p-1.5 text-[#111111] hover:bg-[#E3DFD6]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <p className="text-sm font-semibold text-[#111111]">
                            ₹
                            {(
                              item.product.priceInr * item.quantity
                            ).toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#E3DFD6] bg-[#F7F5F0] px-6 py-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.18em] text-[#5A5751]">
                    Subtotal
                  </span>
                  <motion.span
                    key={subtotal}
                    initial={{ scale: 0.92, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="text-lg font-semibold text-[#111111]"
                  >
                    ₹{subtotal.toLocaleString("en-IN")}
                  </motion.span>
                </div>
                <p className="mt-1 text-[11px] text-[#5A5751]">
                  Shipping calculated at checkout.
                </p>

                <Link
                  href="/checkout"
                  onClick={() => setDrawerOpen(false)}
                  className="mt-4 block w-full bg-[#D94E28] py-3.5 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#F7F5F0] transition-opacity hover:opacity-90"
                >
                  Proceed to Checkout
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
