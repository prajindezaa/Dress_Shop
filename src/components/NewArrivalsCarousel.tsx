"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PRODUCTS } from "@/data/catalog";

export function NewArrivalsCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const newArrivals = PRODUCTS.filter((p) => p.isNewArrival);

  const scrollByCard = (direction: "prev" | "next") => {
    if (!trackRef.current) return;
    const step = trackRef.current.clientWidth * 0.75;
    trackRef.current.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="new-arrivals"
      className="border-t border-[#E3DFD6] bg-[#F7F5F0] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#D94E28] font-medium">
              Fresh Drop
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-normal tracking-tight text-[#111111]">
              New Arrivals
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard("prev")}
              aria-label="Previous arrivals"
              className="flex h-10 w-10 items-center justify-center border border-[#111111]/20 text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F7F5F0]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("next")}
              aria-label="Next arrivals"
              className="flex h-10 w-10 items-center justify-center border border-[#111111]/20 text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F7F5F0]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {newArrivals.map((product) => (
            <motion.article
              key={product.id}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="w-[75vw] sm:w-[44vw] lg:w-[28vw] shrink-0 snap-start group"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] border border-[#E4DDD0] bg-white shadow-xs">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 75vw, (max-width: 1024px) 44vw, 28vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 bg-[#F7F5F0]/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[#111111]">
                  {product.gender}
                </span>
              </div>

              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-medium text-[#111111]">
                    {product.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#5A5751]">
                    {product.fitNote} · {product.fabric}
                  </p>
                </div>
                <p className="text-sm font-semibold text-[#111111] shrink-0">
                  ₹{product.priceInr.toLocaleString("en-IN")}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
