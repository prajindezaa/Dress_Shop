import Image from "next/image";
import Link from "next/link";

export function EditorialBanner() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <div className="relative overflow-hidden rounded-[6px] border border-[#E4DDD0] bg-[#14213D] text-[#F5F0E6]">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-center">
          <div className="p-8 sm:p-14 lg:col-span-6">
            <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
              Featured Collection
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl font-normal leading-tight">
              The French Terry &amp; Linen Edit
            </h2>
            <p className="mt-4 text-sm text-[#F5F0E6]/80 leading-relaxed max-w-md">
              Breathable, heavyweight cottons and relaxed linen blends tailored
              for Indian mornings and effortless evenings.
            </p>
            <Link
              href="/shop"
              className="mt-8 inline-block rounded-[6px] bg-[#D95D24] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-opacity hover:opacity-90"
            >
              Explore Collection
            </Link>
          </div>
          <div className="relative aspect-[4/3] lg:aspect-[5/4] lg:col-span-6">
            <Image
              src="/products/ChatGPT Image Dec 21, 2026, 09_05_33 PM.png"
              alt="The French Terry & Linen Edit"
              fill
              loading="lazy"
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
