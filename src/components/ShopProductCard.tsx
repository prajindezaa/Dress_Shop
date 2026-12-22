"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Heart, Check } from "lucide-react";
import type { Product } from "@/data/catalog";
import { useCart } from "@/components/CartContext";

interface ShopProductCardProps {
  product: Product;
  index: number;
  secondaryImage: string;
}

const COLOR_DOTS = [
  { name: "Off-White", hex: "#F5F0E6" },
  { name: "Navy", hex: "#14213D" },
  { name: "Olive", hex: "#5B6349" },
];

export function ShopProductCard({
  product,
  index,
  secondaryImage,
}: ShopProductCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [showSecondary, setShowSecondary] = useState(false);
  const [liked, setLiked] = useState(false);
  const [selectedSize, setSelectedSize] = useState(
    product.category === "Pants" ? "32" : "M"
  );
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  const mrp = Math.round(product.priceInr * 1.2);
  const discountPct = Math.round(((mrp - product.priceInr) / mrp) * 100);
  const quickSizes =
    product.category === "Pants" ? ["28", "30", "32", "34"] : ["S", "M", "L", "XL"];

  const handleQuickAdd = (size: string) => {
    setSelectedSize(size);
    addItem(product, size, "Off-White");
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <motion.article
      layout
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.05, 0.3),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex flex-col"
    >
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-[6px] border border-[#E4DDD0] bg-white shadow-xs touch-pan-y"
        onMouseEnter={() => setShowSecondary(true)}
        onMouseLeave={() => setShowSecondary(false)}
        onClick={() => setShowSecondary((prev) => !prev)}
      >
        <Image
          src={showSecondary ? secondaryImage : product.image}
          alt={product.name}
          fill
          loading="lazy"
          sizes="(max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <span
          className={`absolute top-2.5 left-2.5 rounded-[4px] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
            product.isNewArrival
              ? "bg-[#14213D] text-[#F5F0E6]"
              : "bg-[#D95D24] text-white"
          }`}
        >
          {product.isNewArrival ? "New" : "Sale"}
        </span>

        <motion.button
          type="button"
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          onClick={(e) => {
            e.stopPropagation();
            setLiked((prev) => !prev);
          }}
          whileTap={{ scale: 0.85 }}
          animate={liked ? { scale: [1, 1.25, 1] } : { scale: 1 }}
          transition={{ duration: 0.25 }}
          className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#14213D] shadow-xs"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              liked ? "fill-[#D95D24] text-[#D95D24]" : "text-[#14213D]"
            }`}
            strokeWidth={1.7}
          />
        </motion.button>

        {/* Quick Add with Size */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-2.5 left-2.5 right-2.5 rounded-[6px] bg-[#14213D]/95 p-2 text-[#F5F0E6] opacity-100 sm:opacity-0 transition-opacity duration-200 sm:group-hover:opacity-100"
        >
          {added ? (
            <div className="flex items-center justify-center gap-1.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em]">
              <Check className="h-3.5 w-3.5 text-[#D95D24]" />
              Added ({selectedSize})
            </div>
          ) : (
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] uppercase tracking-[0.12em] text-[#F5F0E6]/75 pl-1">
                Quick Add:
              </span>
              <div className="flex items-center gap-1">
                {quickSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => handleQuickAdd(sz)}
                    className="rounded-[4px] border border-[#F5F0E6]/25 px-1.5 py-0.5 text-[10px] font-medium hover:bg-[#D95D24] hover:border-[#D95D24] transition-colors"
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 space-y-1.5">
        <div className="flex items-center gap-1.5">
          {COLOR_DOTS.map((dot) => (
            <span
              key={dot.name}
              title={dot.name}
              className="h-2.5 w-2.5 rounded-full border border-[#E4DDD0]"
              style={{ backgroundColor: dot.hex }}
            />
          ))}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="block text-sm font-medium text-[#14213D] truncate hover:underline"
        >
          {product.name}
        </Link>

        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-[#14213D]">
            ₹{product.priceInr.toLocaleString("en-IN")}
          </span>
          <span className="text-xs text-[#4A5568] line-through">
            ₹{mrp.toLocaleString("en-IN")}
          </span>
          <span className="text-[11px] font-medium text-[#D95D24]">
            {discountPct}% off
          </span>
        </div>
      </div>
    </motion.article>
  );
}
