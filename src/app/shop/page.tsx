"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "motion/react";
import { SlidersHorizontal, X } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ShopProductCard } from "@/components/ShopProductCard";
import {
  FilterBottomSheet,
  type FilterState,
} from "@/components/FilterBottomSheet";
import { PRODUCTS } from "@/data/catalog";

const DEFAULT_FILTERS: FilterState = {
  category: "All",
  size: "All",
  color: "All",
  maxPrice: 3000,
};

const CATEGORIES = [
  "All",
  "T-Shirts",
  "Polos",
  "Shirts",
  "Hoodies",
  "Sweatshirts",
  "Pants",
  "Joggers",
];

const SIZES = ["All", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36"];
const COLORS = [
  { name: "All", hex: "transparent" },
  { name: "Off-White", hex: "#F5F0E6" },
  { name: "Navy", hex: "#14213D" },
  { name: "Olive", hex: "#5B6349" },
  { name: "Sand", hex: "#D6CBB8" },
];

export default function ShopPage() {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">(
    "featured"
  );
  const [visibleCount, setVisibleCount] = useState(8);
  const [sheetOpen, setSheetOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const list = PRODUCTS.filter((p) => {
      if (filters.category !== "All" && p.category !== filters.category) {
        return false;
      }
      if (p.priceInr > filters.maxPrice) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.priceInr - a.priceInr);
    }
    return list;
  }, [filters, sortBy]);

  const activeChips: { key: keyof FilterState; label: string }[] = [];
  if (filters.category !== "All")
    activeChips.push({ key: "category", label: filters.category });
  if (filters.size !== "All")
    activeChips.push({ key: "size", label: `Size: ${filters.size}` });
  if (filters.color !== "All")
    activeChips.push({ key: "color", label: filters.color });
  if (filters.maxPrice < 3000)
    activeChips.push({
      key: "maxPrice",
      label: `Under ₹${filters.maxPrice.toLocaleString("en-IN")}`,
    });

  const clearChip = (key: keyof FilterState) => {
    setFilters((prev) => ({ ...prev, [key]: DEFAULT_FILTERS[key] }));
  };

  const displayed = filteredProducts.slice(0, visibleCount);

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      <Header />

      {/* Slim Category Banner */}
      <div className="mt-20 bg-[#14213D] py-8 text-[#F5F0E6] sm:mt-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <nav className="text-[11px] uppercase tracking-[0.16em] text-[#F5F0E6]/70">
            <Link href="/" className="hover:text-white">
              Home
            </Link>{" "}
            / <span className="text-[#F5F0E6]">Shop</span>
            {filters.category !== "All" && <> / {filters.category}</>}
          </nav>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-normal">
            {filters.category === "All" ? "All Casual Wear" : filters.category}
          </h1>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, category: cat }))}
              className={`shrink-0 rounded-[6px] border px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                filters.category === cat
                  ? "border-[#14213D] bg-[#14213D] text-[#F5F0E6]"
                  : "border-[#E4DDD0] bg-white text-[#14213D] hover:border-[#14213D]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Count, Active Chips & Sort */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DDD0] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#4A5568]">
              Showing {displayed.length} of {filteredProducts.length} products
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => clearChip(chip.key)}
                className="inline-flex items-center gap-1 rounded-[6px] border border-[#E4DDD0] bg-white px-2.5 py-1 text-[11px] text-[#14213D]"
              >
                {chip.label}
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 rounded-[6px] border border-[#14213D] bg-white px-4 py-2 text-xs font-medium uppercase tracking-[0.14em]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </button>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")
              }
              aria-label="Sort products"
              className="rounded-[6px] border border-[#E4DDD0] bg-white px-3 py-2 text-xs text-[#14213D] focus:border-[#14213D] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Desktop Left Sidebar Filters */}
          <aside className="hidden lg:block lg:col-span-3 space-y-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#14213D] mb-3">
                Size
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, size: sz }))}
                    className={`rounded-[6px] border px-2.5 py-1 text-xs ${
                      filters.size === sz
                        ? "border-[#14213D] bg-[#14213D] text-[#F5F0E6]"
                        : "border-[#E4DDD0] bg-white text-[#14213D]"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#14213D] mb-3">
                Colour
              </p>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, color: c.name }))}
                    className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-xs ${
                      filters.color === c.name
                        ? "border-[#14213D] bg-[#14213D] text-[#F5F0E6]"
                        : "border-[#E4DDD0] bg-white text-[#14213D]"
                    }`}
                  >
                    {c.hex !== "transparent" && (
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-[#E4DDD0]"
                        style={{ backgroundColor: c.hex }}
                      />
                    )}
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#14213D]">
                  Max Price
                </p>
                <span className="text-xs font-semibold">
                  ₹{filters.maxPrice.toLocaleString("en-IN")}
                </span>
              </div>
              <input
                type="range"
                min={999}
                max={3000}
                step={100}
                value={filters.maxPrice}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))
                }
                className="w-full accent-[#D95D24]"
              />
            </div>

            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="w-full rounded-[6px] border border-[#14213D] py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#14213D]"
            >
              Reset All
            </button>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {displayed.length === 0 ? (
              <div className="rounded-[6px] border border-[#E4DDD0] bg-white p-12 text-center">
                <h2 className="font-display text-3xl font-normal">
                  No matching pieces
                </h2>
                <p className="mt-2 text-sm text-[#4A5568]">
                  Try adjusting your price range or clearing a category filter.
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="mt-6 rounded-[6px] bg-[#D95D24] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-5">
                  <AnimatePresence mode="popLayout">
                    {displayed.map((product, index) => (
                      <ShopProductCard
                        key={product.id}
                        product={product}
                        index={index}
                        secondaryImage={
                          PRODUCTS[(index + 1) % PRODUCTS.length].image
                        }
                      />
                    ))}
                  </AnimatePresence>
                </div>

                {visibleCount < filteredProducts.length && (
                  <div className="mt-12 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 4)}
                      className="rounded-[6px] border border-[#14213D] bg-white px-8 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#14213D] hover:bg-[#14213D] hover:text-[#F5F0E6] transition-colors"
                    >
                      Load More
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <FilterBottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      <Footer />
    </div>
  );
}
