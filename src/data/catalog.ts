export interface Product {
  id: string;
  slug: string;
  name: string;
  category:
    | "T-Shirts"
    | "Polos"
    | "Shirts"
    | "Hoodies"
    | "Sweatshirts"
    | "Pants"
    | "Joggers";
  gender: "Men" | "Women" | "Unisex";
  priceInr: number;
  image: string;
  secondaryImage?: string;
  sizes?: string[];
  color?: string;
  fitNote: string;
  fabric: string;
  isNewArrival?: boolean;
}

export const HERO_IMAGE = "/products/hero.png";
export const LOGO_IMAGE = "/products/Vintage Sunday Fit Sun Logo.png";

export const OFFERS_MARQUEE = [
  "Free shipping above ₹999",
  "7-day return or exchange on unworn items",
  "UPI, cards, net banking & cash on delivery",
  "Delivery across India in 3–7 business days",
  "Sunday comfort, every day",
];

export interface CategoryTile {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
}

export const CATEGORY_TILES: CategoryTile[] = [
  {
    id: "t-shirts",
    title: "T-Shirts",
    subtitle: "Heavyweight combed cotton",
    image: "/products/prod-1.png",
    href: "/shop?category=T-Shirts",
  },
  {
    id: "shirts",
    title: "Shirts",
    subtitle: "Relaxed linen & oxford",
    image: "/products/prod-2.png",
    href: "/shop?category=Shirts",
  },
  {
    id: "polos",
    title: "Polos",
    subtitle: "Classic knit collar",
    image: "/products/prod-3.png",
    href: "/shop?category=Polos",
  },
  {
    id: "hoodies",
    title: "Hoodies & Sweatshirts",
    subtitle: "Brushed French terry",
    image: "/products/prod-4.png",
    href: "/shop?category=Hoodies",
  },
  {
    id: "pants",
    title: "Pants & Joggers",
    subtitle: "Tailored ease for daily wear",
    image: "/products/prod-5.png",
    href: "/shop?category=Pants",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "sf-01",
    slug: "sunday-relaxed-overshirt",
    name: "Sunday Relaxed Overshirt",
    category: "Shirts",
    gender: "Men",
    priceInr: 2299,
    image: "/products/prod-1.png",
    fitNote: "Relaxed boxy drape",
    fabric: "100% Cotton Twill",
    isNewArrival: true,
  },
  {
    id: "sf-02",
    slug: "morning-linen-camp-shirt",
    name: "Morning Linen Camp Shirt",
    category: "Shirts",
    gender: "Women",
    priceInr: 1899,
    image: "/products/prod-2.png",
    fitNote: "Easy resort collar",
    fabric: "Linen-Cotton Blend",
    isNewArrival: true,
  },
  {
    id: "sf-03",
    slug: "classic-knit-polo",
    name: "Classic Knit Polo",
    category: "Polos",
    gender: "Men",
    priceInr: 1699,
    image: "/products/prod-3.png",
    fitNote: "Regular tailored fit",
    fabric: "Breathable Piqué Knit",
    isNewArrival: true,
  },
  {
    id: "sf-04",
    slug: "heavyweight-sunday-hoodie",
    name: "Heavyweight Sunday Hoodie",
    category: "Hoodies",
    gender: "Unisex",
    priceInr: 2499,
    image: "/products/prod-4.png",
    fitNote: "Dropped shoulder, 420 GSM",
    fabric: "Organic French Terry",
    isNewArrival: true,
  },
  {
    id: "sf-05",
    slug: "pleated-everyday-trousers",
    name: "Pleated Everyday Trousers",
    category: "Pants",
    gender: "Women",
    priceInr: 2199,
    image: "/products/prod-5.png",
    fitNote: "High-rise wide leg",
    fabric: "Soft Cotton Chino",
    isNewArrival: true,
  },
  {
    id: "sf-06",
    slug: "essential-supima-tee",
    name: "Essential Supima Tee",
    category: "T-Shirts",
    gender: "Unisex",
    priceInr: 999,
    image: "/products/prod-6.png",
    fitNote: "Clean crew neck",
    fabric: "240 GSM Combed Cotton",
    isNewArrival: true,
  },
  {
    id: "sf-07",
    slug: "tapered-sunday-joggers",
    name: "Tapered Sunday Joggers",
    category: "Joggers",
    gender: "Men",
    priceInr: 1799,
    image: "/products/prod-7.png",
    fitNote: "Elasticated waist, ankle taper",
    fabric: "Loopback Cotton Fleece",
    isNewArrival: false,
  },
  {
    id: "sf-08",
    slug: "terry-crewneck-sweatshirt",
    name: "Terry Crewneck Sweatshirt",
    category: "Sweatshirts",
    gender: "Women",
    priceInr: 1999,
    image: "/products/prod-8.png",
    fitNote: "Slightly cropped, relaxed",
    fabric: "380 GSM French Terry",
    isNewArrival: false,
  },
];

export const SHOP_THE_LOOK_IMAGE = "/products/hero.png";

export const SHOP_THE_LOOK_ITEMS = [
  {
    id: "look-1",
    name: "Sunday Relaxed Overshirt",
    category: "Outerwear / Shirts",
    priceInr: 2299,
    image: "/products/prod-1.png",
    sizeRange: "S – XXL",
  },
  {
    id: "look-2",
    name: "Essential Supima Tee",
    category: "Base Layer",
    priceInr: 999,
    image: "/products/prod-6.png",
    sizeRange: "S – XXL",
  },
  {
    id: "look-3",
    name: "Pleated Everyday Trousers",
    category: "Bottoms",
    priceInr: 2199,
    image: "/products/prod-5.png",
    sizeRange: "28 – 38",
  },
];
