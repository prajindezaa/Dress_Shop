import Image from "next/image";
import Link from "next/link";

export function BrandStory() {
  return (
    <section className="border-t border-[#E4DDD0] bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] border border-[#E4DDD0]">
              <Image
                src="/products/ChatGPT Image Dec 21, 2026, 09_05_25 PM.png"
                alt="Sunday Fit brand story"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-8">
            <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
              Our Philosophy
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-normal leading-tight text-[#14213D]">
              Relaxed, well-fitting everyday clothing with a classic look.
            </h2>
            <p className="mt-5 text-base text-[#4A5568] leading-relaxed">
              Sunday Fit is built for Indian shoppers who value comfort without
              compromising on silhouette. Every piece is cut from breathable
              fabrics and priced honestly in ₹.
            </p>
            <Link
              href="/about"
              className="mt-8 inline-block rounded-[6px] border border-[#14213D] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#14213D] transition-colors hover:bg-[#14213D] hover:text-[#F5F0E6]"
            >
              Read Our Story
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
