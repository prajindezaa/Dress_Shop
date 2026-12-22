"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

export interface FilterState {
  category: string;
  size: string;
  color: string;
  maxPrice: number;
}

interface FilterBottomSheetProps {
  open: boolean;
  onClose: () => void;
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
}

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
const COLORS = ["All", "Off-White", "Charcoal", "Olive", "Sand", "Navy"];

export function FilterBottomSheet({
  open,
  onClose,
  filters,
  onChange,
  onReset,
}: FilterBottomSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#111111]/45 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-2xl border-t border-[#E3DFD6] bg-[#F7F5F0] p-6 sm:p-8 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#E3DFD6] pb-4">
              <h2 className="font-display text-2xl font-medium text-[#111111]">
                Filter Collection
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close filters"
                className="p-1.5 text-[#111111] hover:opacity-70"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#5A5751] mb-3">
                  Category
                </p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onChange({ ...filters, category: cat })}
                      className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.14em] border transition-colors ${
                        filters.category === cat
                          ? "border-[#111111] bg-[#111111] text-[#F7F5F0]"
                          : "border-[#E3DFD6] text-[#111111] hover:border-[#111111]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#5A5751] mb-3">
                  Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => onChange({ ...filters, size })}
                      className={`px-3 py-1.5 text-xs uppercase tracking-[0.14em] border transition-colors ${
                        filters.size === size
                          ? "border-[#111111] bg-[#111111] text-[#F7F5F0]"
                          : "border-[#E3DFD6] text-[#111111] hover:border-[#111111]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#5A5751] mb-3">
                  Colour
                </p>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => onChange({ ...filters, color })}
                      className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.14em] border transition-colors ${
                        filters.color === color
                          ? "border-[#111111] bg-[#111111] text-[#F7F5F0]"
                          : "border-[#E3DFD6] text-[#111111] hover:border-[#111111]"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#5A5751]">
                    Max Price
                  </p>
                  <span className="text-sm font-semibold text-[#111111]">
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
                    onChange({ ...filters, maxPrice: Number(e.target.value) })
                  }
                  className="w-full accent-[#D94E28]"
                />
              </div>
            </div>

            <div className="mt-8 flex items-center gap-3 border-t border-[#E3DFD6] pt-5">
              <button
                type="button"
                onClick={onReset}
                className="flex-1 border border-[#111111] py-3 text-xs uppercase tracking-[0.16em] text-[#111111]"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-[#D94E28] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F7F5F0]"
              >
                Apply Filters
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
