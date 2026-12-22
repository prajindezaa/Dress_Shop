"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { HERO_IMAGE } from "@/data/catalog";

const HEADLINE_LINES = ["Sunday comfort,", "every day."];

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-[#111111]">
      <motion.div
        initial={shouldReduceMotion ? { scale: 1 } : { scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 12, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0"
      >
        <Image
          src={HERO_IMAGE}
          alt="Sunday Fit editorial casual wear lookbook"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/80 via-[#111111]/25 to-[#111111]/30" />
      </motion.div>

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-16 sm:px-8 sm:pb-24">
        <motion.p
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mb-4 text-xs uppercase tracking-[0.24em] text-[#F7F5F0]/85"
        >
          Issue 01 — Men&apos;s &amp; Women&apos;s Casual Wear
        </motion.p>

        <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl font-normal leading-[0.98] tracking-tight text-[#F7F5F0]">
          {HEADLINE_LINES.map((line, index) => (
            <span key={line} className="block overflow-hidden">
              <motion.span
                className="block"
                initial={
                  shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 36 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.25 + index * 0.16,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.65 }}
          className="mt-8 flex flex-wrap items-center gap-5"
        >
          <Link
            href="/shop"
            className="group inline-flex items-center gap-3 rounded-[6px] bg-[#D95D24] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-sm transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            Shop Now
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <Link
            href="#new-arrivals"
            className="inline-flex items-center rounded-[6px] border border-[#F5F0E6]/70 bg-[#14213D]/40 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5F0E6] backdrop-blur-xs transition-colors hover:bg-[#F5F0E6] hover:text-[#14213D]"
          >
            New Arrivals
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
