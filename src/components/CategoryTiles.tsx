"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_TILES } from "@/data/catalog";

export function CategoryTiles() {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <section id="categories" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
      <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#D94E28] font-medium">
            Curated Wardrobe
          </p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-normal tracking-tight text-[#111111]">
            Shop by Category
          </h2>
        </div>
        <p className="max-w-sm text-sm text-[#5A5751]">
          Relaxed, well-fitting everyday clothing with a classic look. Tap or hover to explore.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {CATEGORY_TILES.map((tile) => {
          const isExpanded = activeId === tile.id;
          return (
            <motion.div
              key={tile.id}
              onHoverStart={() => setActiveId(tile.id)}
              onHoverEnd={() => setActiveId(null)}
              onTap={() => setActiveId(isExpanded ? null : tile.id)}
              animate={{ scale: isExpanded ? 1.03 : 1 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="group relative aspect-[4/5] overflow-hidden rounded-[6px] border border-[#E4DDD0] bg-white shadow-xs cursor-pointer"
            >
              <Image
                src={tile.image}
                alt={tile.title}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/80 via-[#111111]/20 to-transparent" />

              <Link
                href={tile.href}
                className="absolute inset-0 flex flex-col justify-end p-5 text-[#F7F5F0]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-2xl font-medium leading-tight">
                      {tile.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#F7F5F0]/80">{tile.subtitle}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 opacity-75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
