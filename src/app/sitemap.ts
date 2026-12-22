import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/data/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://dressshop-chi.vercel.app";
  const staticRoutes = [
    "",
    "/shop",
    "/about",
    "/contact",
    "/size-guide",
    "/shipping-returns",
    "/order-tracking",
    "/track-order",
    "/privacy-policy",
    "/terms",
  ].map((r) => ({ url: `${base}${r}`, lastModified: new Date() }));

  const productRoutes = PRODUCTS.map((p) => ({
    url: `${base}/product/${p.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...productRoutes];
}
