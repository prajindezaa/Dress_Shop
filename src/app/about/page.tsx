import Image from "next/image";
import Link from "next/link";
import { Feather, Scissors, ShieldCheck } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HERO_IMAGE } from "@/data/catalog";

const VALUES = [
  {
    icon: Feather,
    title: "Breathable Fabrics",
    body: "Combed cottons, linen blends, and French terry chosen for Indian weather.",
  },
  {
    icon: Scissors,
    title: "Relaxed Tailoring",
    body: "Clean, easy silhouettes that move with you from morning coffee to late evenings.",
  },
  {
    icon: ShieldCheck,
    title: "Honest Everyday Value",
    body: "Transparent pricing in ₹, clear size guides, and zero artificial urgency.",
  },
];

const LIFESTYLE_GALLERY = [
  "/products/ChatGPT Image Dec 21, 2026, 09_05_21 PM.png",
  "/products/ChatGPT Image Dec 21, 2026, 09_05_25 PM.png",
  "/products/ChatGPT Image Dec 21, 2026, 09_05_33 PM.png",
  "/products/ChatGPT Image Dec 21, 2026, 09_05_41 PM.png",
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      <Header />

      {/* Hero Image with One Strong Line */}
      <section className="relative mt-20 h-[60vh] min-h-[420px] w-full overflow-hidden bg-[#14213D] sm:mt-24">
        <Image
          src={HERO_IMAGE}
          alt="Sunday Fit editorial"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14213D]/80 via-[#14213D]/25 to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl items-end px-5 pb-14 sm:px-8">
          <h1 className="font-display text-4xl sm:text-6xl font-normal text-[#F5F0E6] max-w-2xl leading-[1.05]">
            Sunday comfort, every day.
          </h1>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 py-20 sm:px-8 space-y-24">
        {/* Our Story & Why "Sunday" */}
        <section className="grid grid-cols-1 gap-12 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
              Our Story
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-normal">
              Classic casual wear, made to live in.
            </h2>
            <p className="mt-4 text-base text-[#4A5568] leading-relaxed">
              Sunday Fit makes relaxed, well-fitting everyday clothing with a
              classic look. We focus on essential pieces—t-shirts, polos,
              shirts, hoodies, sweatshirts, pants, and joggers—that feel
              effortless from the first wear.
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
              Why &ldquo;Sunday&rdquo;
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-normal">
              A slower pace, built into your wardrobe.
            </h2>
            <p className="mt-4 text-base text-[#4A5568] leading-relaxed">
              Sunday is the day you reach for what feels best—nothing stiff,
              nothing loud. Our goal is to bring that same ease to every day of
              the week.
            </p>
          </div>
        </section>

        {/* Three Icon Value Cards */}
        <section>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-[6px] border border-[#E4DDD0] bg-white p-7 shadow-xs"
                >
                  <Icon className="h-6 w-6 text-[#D95D24]" strokeWidth={1.6} />
                  <h3 className="mt-4 font-display text-2xl font-medium">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#4A5568] leading-relaxed">
                    {val.body}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Fabric & Fit Focus */}
        <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] border border-[#E4DDD0]">
              <Image
                src="/products/ChatGPT Image Dec 21, 2026, 09_05_28 PM.png"
                alt="Knit fabric close-up"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] border border-[#E4DDD0]">
              <Image
                src="/products/ChatGPT Image Dec 21, 2026, 09_05_38 PM.png"
                alt="Tailored trousers fit"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-6">
            <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
              Fabric &amp; Fit
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-normal">
              Designed for movement and comfort.
            </h2>
            <p className="mt-4 text-base text-[#4A5568] leading-relaxed">
              From breathable piqué knits and linen-cotton blends to heavyweight
              French terry, every fabric is selected to hold its shape wash
              after wash.
            </p>
          </div>
        </section>

        {/* Lifestyle Gallery */}
        <section>
          <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
            Lookbook
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-normal">
            In Everyday Motion
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {LIFESTYLE_GALLERY.map((src, idx) => (
              <div
                key={`${src}-${idx}`}
                className="relative aspect-[4/5] overflow-hidden rounded-[6px] border border-[#E4DDD0] bg-white"
              >
                <Image
                  src={src}
                  alt={`Sunday Fit lookbook ${idx + 1}`}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Shop CTA */}
        <section className="rounded-[6px] border border-[#E4DDD0] bg-[#14213D] p-10 sm:p-14 text-center text-[#F5F0E6]">
          <h2 className="font-display text-3xl sm:text-5xl font-normal">
            Ready for everyday comfort?
          </h2>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-[6px] bg-[#D95D24] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white"
          >
            Shop the Collection
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
