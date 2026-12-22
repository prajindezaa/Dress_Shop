"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Ruler,
  X,
  ZoomIn,
  Truck,
  RotateCcw,
  ShieldCheck,
  Heart,
  Share2,
  Minus,
  Plus,
  ChevronDown,
} from "lucide-react";
import { PRODUCTS, type Product } from "@/data/catalog";
import { useCart } from "@/components/CartContext";

const SWATCHES = [
  { name: "Off-White", hex: "#F5F0E6" },
  { name: "Navy", hex: "#14213D" },
  { name: "Olive", hex: "#5B6349" },
];

const RECENT_KEY = "sunday-fit-recently-viewed";

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const { addItem, setDrawerOpen } = useCart();

  const baseIdx = PRODUCTS.findIndex((p) => p.id === product.id);
  const gallery = [
    product.image,
    PRODUCTS[(baseIdx + 1) % PRODUCTS.length].image,
    PRODUCTS[(baseIdx + 2) % PRODUCTS.length].image,
  ];

  const isPants = product.category === "Pants";
  const sizes = isPants
    ? ["28", "30", "32", "34", "36", "38"]
    : ["S", "M", "L", "XL", "XXL"];
  const soldOutSize = isPants ? "38" : "XXL";

  const mrp = Math.round(product.priceInr * 1.2);
  const discountPct = Math.round(((mrp - product.priceInr) / mrp) * 100);

  const [activePhoto, setActivePhoto] = useState(0);
  const [selectedColor, setSelectedColor] = useState(SWATCHES[0].name);
  const [selectedSize, setSelectedSize] = useState(sizes[1]);
  const [qty, setQty] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [liked, setLiked] = useState(false);
  const [shared, setShared] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [pincode, setPincode] = useState("");
  const [deliveryMsg, setDeliveryMsg] = useState("");
  const [openAccordion, setOpenAccordion] = useState<string | null>("desc");
  const [recentlyViewed] = useState<Product[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const slugs: string[] = raw ? JSON.parse(raw) : [];
      return slugs
        .filter((s) => s !== product.slug)
        .map((s) => PRODUCTS.find((p) => p.slug === s))
        .filter((p): p is Product => Boolean(p));
    } catch {
      return [];
    }
  });
  const [flying, setFlying] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const slugs: string[] = raw ? JSON.parse(raw) : [];
      const next = [product.slug, ...slugs.filter((s) => s !== product.slug)].slice(0, 5);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, [product.slug]);

  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);
  const completeLook = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 2);

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) {
      addItem(product, selectedSize, selectedColor);
    }
    setFlying(true);
    setTimeout(() => setFlying(false), 650);
  };

  const handleBuyNow = () => {
    for (let i = 0; i < qty; i++) {
      addItem(product, selectedSize, selectedColor);
    }
    setDrawerOpen(false);
    router.push("/checkout");
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
      }
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      // ignore
    }
  };

  const checkPincode = () => {
    if (!/^\d{6}$/.test(pincode.trim())) {
      setDeliveryMsg("Enter a valid 6-digit PIN code.");
      return;
    }
    setDeliveryMsg("Estimated delivery in 3–7 business days. Cash on Delivery available.");
  };

  const accordions = [
    {
      id: "desc",
      title: "Description",
      body: `${product.name} is crafted for everyday comfort with a ${product.fitNote.toLowerCase()} silhouette. Designed for Indian weather and effortless layering.`,
    },
    {
      id: "fabric",
      title: "Fabric & Fit",
      body: `Fabric: ${product.fabric}. Fit: ${product.fitNote}.`,
    },
    {
      id: "care",
      title: "Care",
      body: "Machine wash cold with like colours. Do not bleach. Dry in shade.",
    },
    {
      id: "shipping",
      title: "Shipping & Returns",
      body: "Free shipping above ₹999, otherwise ₹79. 7-day return or exchange for unworn items with original tags.",
    },
  ];

  return (
    <>
      <div className="mx-auto max-w-7xl px-5 pt-28 pb-32 sm:px-8 sm:pt-36">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-[6px] border border-[#E4DDD0] bg-white shadow-xs">
              <div className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {gallery.map((src, idx) => (
                  <div
                    key={`${src}-${idx}`}
                    onClick={() => setZoomed((z) => !z)}
                    className="relative aspect-[4/5] w-full shrink-0 snap-center cursor-zoom-in overflow-hidden"
                  >
                    <motion.div
                      animate={{ scale: zoomed && activePhoto === idx ? 1.45 : 1 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="relative h-full w-full"
                    >
                      <Image
                        src={gallery[activePhoto] ?? src}
                        alt={`${product.name} view ${idx + 1}`}
                        fill
                        priority={idx === 0}
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover"
                      />
                    </motion.div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label="Toggle zoom"
                className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-[6px] bg-white/90 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#14213D] shadow-xs"
              >
                <ZoomIn className="h-3.5 w-3.5" />
                {zoomed ? "Reset" : "Zoom"}
              </button>
            </div>

            <div className="mt-3 flex gap-3">
              {gallery.map((src, idx) => (
                <button
                  key={`thumb-${idx}`}
                  type="button"
                  onClick={() => setActivePhoto(idx)}
                  className={`relative aspect-[4/5] w-20 overflow-hidden rounded-[6px] border transition-opacity ${
                    activePhoto === idx
                      ? "border-[#14213D] opacity-100"
                      : "border-[#E4DDD0] opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={src}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    fill
                    loading="lazy"
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.2em] text-[#D95D24] font-medium">
                {product.gender} · {product.category}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLiked((l) => !l)}
                  aria-label="Wishlist"
                  className="rounded-[6px] border border-[#E4DDD0] bg-white p-2 text-[#14213D]"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      liked ? "fill-[#D95D24] text-[#D95D24]" : ""
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share"
                  className="rounded-[6px] border border-[#E4DDD0] bg-white p-2 text-[#14213D]"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            {shared && (
              <p className="mt-1 text-right text-[11px] text-[#D95D24]">
                Link copied
              </p>
            )}

            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-normal tracking-tight text-[#14213D]">
              {product.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-[#14213D]">
                ₹{product.priceInr.toLocaleString("en-IN")}
              </span>
              <span className="text-sm text-[#4A5568] line-through">
                ₹{mrp.toLocaleString("en-IN")}
              </span>
              <span className="text-xs font-semibold text-[#D95D24]">
                {discountPct}% OFF
              </span>
            </div>
            <p className="mt-1 text-xs text-[#4A5568]">Inclusive of all taxes</p>

            {/* Colour Swatches */}
            <div className="mt-7">
              <p className="text-xs uppercase tracking-[0.18em] text-[#4A5568]">
                Colour:{" "}
                <span className="text-[#14213D] font-medium">{selectedColor}</span>
              </p>
              <div className="mt-3 flex items-center gap-3">
                {SWATCHES.map((swatch, idx) => (
                  <button
                    key={swatch.name}
                    type="button"
                    aria-label={`Select colour ${swatch.name}`}
                    onClick={() => {
                      setSelectedColor(swatch.name);
                      setActivePhoto(idx % gallery.length);
                    }}
                    className={`h-8 w-8 rounded-full border-2 transition-transform ${
                      selectedColor === swatch.name
                        ? "border-[#D95D24] scale-110"
                        : "border-[#E4DDD0]"
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Size Buttons */}
            <div className="mt-7">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-[0.18em] text-[#4A5568]">
                  Size:{" "}
                  <span className="text-[#14213D] font-medium">{selectedSize}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#14213D] underline underline-offset-4 hover:text-[#D95D24]"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  Size Guide
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const isSoldOut = size === soldOutSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={isSoldOut}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[3rem] rounded-[6px] border px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] transition-colors ${
                        isSoldOut
                          ? "border-[#E4DDD0] bg-[#EFECE5] text-[#4A5568]/50 line-through cursor-not-allowed"
                          : selectedSize === size
                          ? "border-[#14213D] bg-[#14213D] text-[#F5F0E6]"
                          : "border-[#E4DDD0] bg-white text-[#14213D] hover:border-[#14213D]"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Add to Cart & Buy Now */}
            <div className="mt-7 flex items-center gap-3">
              <div className="flex items-center rounded-[6px] border border-[#E4DDD0] bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-[#14213D]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="px-3 text-xs font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="p-3 text-[#14213D]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 rounded-[6px] border border-[#14213D] bg-white py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#14213D] transition-colors hover:bg-[#14213D] hover:text-[#F5F0E6]"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 rounded-[6px] bg-[#D95D24] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-opacity hover:opacity-90"
              >
                Buy Now
              </button>
            </div>

            {/* Pincode Delivery Estimate */}
            <div className="mt-7 rounded-[6px] border border-[#E4DDD0] bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#14213D]">
                Check Delivery
              </p>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter 6-digit PIN code"
                  className="flex-1 rounded-[6px] border border-[#E4DDD0] px-3 py-2 text-xs focus:border-[#14213D] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={checkPincode}
                  className="rounded-[6px] bg-[#14213D] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#F5F0E6]"
                >
                  Check
                </button>
              </div>
              {deliveryMsg && (
                <p className="mt-2 text-xs text-[#4A5568]">{deliveryMsg}</p>
              )}
            </div>

            {/* Trust Icons */}
            <div className="mt-6 space-y-2.5 text-xs text-[#4A5568]">
              <div className="flex items-center gap-2.5">
                <Truck className="h-4 w-4 text-[#D95D24] shrink-0" />
                <span>Free shipping above ₹999, otherwise ₹79 (3–7 business days).</span>
              </div>
              <div className="flex items-center gap-2.5">
                <RotateCcw className="h-4 w-4 text-[#D95D24] shrink-0" />
                <span>7-day return or exchange for unworn items with tags.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#D95D24] shrink-0" />
                <span>UPI, cards, net banking &amp; cash on delivery.</span>
              </div>
            </div>

            {/* Accordions */}
            <div className="mt-8 border-t border-[#E4DDD0]">
              {accordions.map((acc) => {
                const isOpen = openAccordion === acc.id;
                return (
                  <div key={acc.id} className="border-b border-[#E4DDD0]">
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : acc.id)}
                      className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#14213D]"
                    >
                      {acc.title}
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-xs leading-relaxed text-[#4A5568]">
                        {acc.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Complete the Look */}
        <section className="mt-20 border-t border-[#E4DDD0] pt-12">
          <h2 className="font-display text-3xl font-normal text-[#14213D]">
            Complete the Look
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {completeLook.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.slug}`}
                className="flex items-center gap-4 rounded-[6px] border border-[#E4DDD0] bg-white p-3.5 hover:border-[#14213D] transition-colors"
              >
                <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-[6px]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    loading="lazy"
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#4A5568]">
                    {item.category}
                  </p>
                  <h3 className="font-display text-xl font-medium text-[#14213D]">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#14213D]">
                    ₹{item.priceInr.toLocaleString("en-IN")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Related Products */}
        <section className="mt-16 border-t border-[#E4DDD0] pt-12">
          <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#14213D]">
            You May Also Like
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {related.map((item) => (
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
                <div className="mt-3 flex items-start justify-between gap-2">
                  <h3 className="text-sm font-medium text-[#14213D] truncate">
                    {item.name}
                  </h3>
                  <p className="text-sm font-semibold text-[#14213D] shrink-0">
                    ₹{item.priceInr.toLocaleString("en-IN")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <section className="mt-16 border-t border-[#E4DDD0] pt-12">
            <h2 className="font-display text-3xl font-normal text-[#14213D]">
              Recently Viewed
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
              {recentlyViewed.map((item) => (
                <Link key={item.id} href={`/product/${item.slug}`} className="group">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] border border-[#E4DDD0] bg-white">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      loading="lazy"
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                  <p className="mt-2 text-sm font-medium text-[#14213D] truncate">
                    {item.name}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Flying Image to Bag Animation */}
      <AnimatePresence>
        {flying && !shouldReduceMotion && (
          <motion.div
            initial={{ opacity: 0.95, scale: 0.6, x: "40vw", y: "75vh" }}
            animate={{ opacity: 0, scale: 0.15, x: "90vw", y: "3vh" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 left-0 z-[60] h-24 w-20 pointer-events-none overflow-hidden rounded-[6px] border border-[#14213D]"
          >
            <Image
              src={gallery[activePhoto]}
              alt="Adding to bag"
              fill
              sizes="80px"
              className="object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Buy Bar on Mobile */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[#E4DDD0] bg-[#F5F0E6]/95 backdrop-blur-md px-5 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#14213D] truncate">
              {product.name}
            </p>
            <p className="text-xs font-semibold text-[#14213D]">
              ₹{product.priceInr.toLocaleString("en-IN")} · {selectedSize}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            className="shrink-0 rounded-[6px] bg-[#D95D24] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
          >
            Add to Cart
          </button>
        </div>
      </div>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSizeGuideOpen(false)}
              className="fixed inset-0 z-50 bg-[#14213D]/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              className="fixed inset-x-4 top-1/2 z-50 mx-auto max-w-lg -translate-y-1/2 rounded-[6px] border border-[#E4DDD0] bg-[#F5F0E6] p-6"
            >
              <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-3">
                <h3 className="font-display text-2xl font-medium text-[#14213D]">
                  Size Guide
                </h3>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  aria-label="Close size guide"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-4 space-y-4 text-xs text-[#4A5568]">
                <div>
                  <p className="font-semibold uppercase tracking-[0.14em] text-[#14213D]">
                    Tops (Chest, inches)
                  </p>
                  <p className="mt-1">S: 38 | M: 40 | L: 42 | XL: 44 | XXL: 46</p>
                </div>
                <div>
                  <p className="font-semibold uppercase tracking-[0.14em] text-[#14213D]">
                    Pants (Waist, inches)
                  </p>
                  <p className="mt-1">Size = Waist in inches (28–38)</p>
                </div>
                <div>
                  <p className="font-semibold uppercase tracking-[0.14em] text-[#14213D]">
                    Joggers (Waist, inches)
                  </p>
                  <p className="mt-1">
                    S: 28–30 | M: 30–32 | L: 32–34 | XL: 34–36 | XXL: 36–38
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
