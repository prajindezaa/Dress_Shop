import Link from "next/link";
import { PRODUCTS } from "@/data/catalog";
import { ShopProductCard } from "@/components/ShopProductCard";

export function BestSellersGrid() {
  const bestSellers = PRODUCTS.slice(0, 4);

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
      <div className="mb-10 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
            Customer Favourites
          </p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-normal tracking-tight text-[#14213D]">
            Best Sellers
          </h2>
        </div>
        <Link
          href="/shop"
          className="text-xs uppercase tracking-[0.18em] font-medium text-[#14213D] underline underline-offset-4 hover:text-[#D95D24]"
        >
          View All
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
        {bestSellers.map((product, index) => (
          <ShopProductCard
            key={product.id}
            product={product}
            index={index}
            secondaryImage={PRODUCTS[(index + 1) % PRODUCTS.length].image}
          />
        ))}
      </div>
    </section>
  );
}
