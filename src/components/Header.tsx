"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useScroll,
  useMotionValueEvent,
} from "motion/react";
import { ShoppingBag, Menu, X, Search, Heart } from "lucide-react";
import { LOGO_IMAGE } from "@/data/catalog";
import { useCart } from "@/components/CartContext";

const NAV_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/about" },
  { label: "Size Guide", href: "/size-guide" },
  { label: "Track Order", href: "/order-tracking" },
];

export function Header() {
  const { scrollY } = useScroll();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { itemCount, setDrawerOpen } = useCart();
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 32);
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      {/* Announcement Bar */}
      <div className="bg-[#14213D] px-4 py-1.5 text-center text-[11px] uppercase tracking-[0.18em] text-[#F5F0E6]">
        Free shipping above ₹999 · 7-day easy returns &amp; exchanges
      </div>

      {/* Main Sticky Bar */}
      <div
        className={`transition-colors duration-300 border-b ${
          isScrolled
            ? "bg-[#F5F0E6]/95 backdrop-blur-md border-[#E4DDD0] shadow-xs"
            : "bg-[#F5F0E6]/90 backdrop-blur-sm border-[#E4DDD0]/60"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 transition-all duration-300 ${
            isScrolled ? "py-2.5" : "py-3.5"
          }`}
        >
          <Link
            href="/"
            className="flex items-center gap-3 focus:outline-none"
            aria-label="Sunday Fit Home"
          >
            <motion.div
              animate={{ scale: isScrolled ? 0.9 : 1 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative h-9 w-9 overflow-hidden rounded-full border border-[#E4DDD0] bg-white"
            >
              <Image
                src={LOGO_IMAGE}
                alt="Sunday Fit Sun Logo"
                fill
                sizes="36px"
                className="object-cover"
                priority
              />
            </motion.div>
            <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#14213D]">
              Sunday Fit
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-xs uppercase tracking-[0.18em] font-medium text-[#14213D] transition-opacity hover:opacity-70"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search"
              className="p-2 text-[#14213D] transition-opacity hover:opacity-70"
            >
              <Search className="h-4.5 w-4.5" strokeWidth={1.7} />
            </button>

            <Link
              href="/shop"
              aria-label="Wishlist"
              className="hidden sm:inline-flex p-2 text-[#14213D] transition-opacity hover:opacity-70"
            >
              <Heart className="h-4.5 w-4.5" strokeWidth={1.7} />
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Shopping Bag"
              className="relative p-2 text-[#14213D] transition-opacity hover:opacity-70"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.7} />
              {isClient && itemCount > 0 && (
                <motion.span
                  key={itemCount}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: [1.3, 1] }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D95D24] px-1 text-[10px] font-semibold text-white"
                >
                  {itemCount}
                </motion.span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-2 text-[#14213D]"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {searchOpen && (
            <motion.form
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              onSubmit={handleSearch}
              className="border-t border-[#E4DDD0] bg-white px-5 py-3 sm:px-8"
            >
              <div className="mx-auto flex max-w-3xl items-center gap-3">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search shirts, polos, hoodies, joggers..."
                  className="flex-1 bg-transparent text-sm text-[#14213D] focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="rounded-[6px] bg-[#14213D] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F5F0E6]"
                >
                  Search
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Slide-in Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-[#14213D]/40 backdrop-blur-xs md:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 z-50 w-72 border-l border-[#E4DDD0] bg-[#F5F0E6] p-6 md:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-4">
                <span className="font-display text-2xl font-semibold text-[#14213D]">
                  Menu
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 text-[#14213D]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-4">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm uppercase tracking-[0.16em] text-[#14213D] font-medium"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm uppercase tracking-[0.16em] text-[#14213D] font-medium"
                >
                  Cart ({itemCount})
                </Link>
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
