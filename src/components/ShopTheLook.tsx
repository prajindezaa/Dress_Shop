"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { SHOP_THE_LOOK_IMAGE, SHOP_THE_LOOK_ITEMS } from "@/data/catalog";

export function ShopTheLook() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="shop-the-look"
      className="border-t border-[#E3DFD6] bg-[#EFECE5] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-12">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D94E28] font-medium">
            Editorial Styling
          </p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-normal tracking-tight text-[#14213D]">
            Style the Sunday look
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#E3DFD6]">
              <Image
                src={SHOP_THE_LOOK_IMAGE}
                alt="Sunday Fit complete editorial look"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-5">
            {SHOP_THE_LOOK_ITEMS.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={
                  shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.14,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex items-center gap-4 border border-[#E3DFD6] bg-[#F7F5F0] p-4"
              >
                <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-[#E3DFD6]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    loading="lazy"
                    sizes="80px"
                    className="object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#5A5751]">
                    {item.category}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-medium text-[#111111] truncate">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#5A5751]">
                    Sizes: {item.sizeRange}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-[#111111]">
                    ₹{item.priceInr.toLocaleString("en-IN")}
                  </p>
                  <button
                    type="button"
                    className="mt-2 border border-[#111111] px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F7F5F0]"
                  >
                    Add
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
