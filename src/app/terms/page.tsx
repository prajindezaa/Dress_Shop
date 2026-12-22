import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const SECTIONS = [
  {
    id: "pricing",
    num: "01",
    title: "Pricing",
    body: "All prices on Sunday Fit are listed in Indian Rupees (₹) and are inclusive of applicable taxes.",
  },
  {
    id: "orders-returns",
    num: "02",
    title: "Orders, Delivery & Returns",
    body: "Orders are dispatched within 1–2 business days and delivered in 3–7 business days. Returns and exchanges are accepted within 7 days of delivery for unworn items with original tags.",
  },
  {
    id: "payment",
    num: "03",
    title: "Payment",
    body: "We accept UPI, Credit & Debit Cards, Net Banking, and Cash on Delivery. Orders are confirmed once payment is authorized or COD is selected.",
  },
  {
    id: "cancellation",
    num: "04",
    title: "Cancellation",
    body: "Orders may be cancelled before dispatch by contacting support@sundayfit.in with your Order ID. Once dispatched, standard 7-day return rules apply.",
  },
  {
    id: "liability",
    num: "05",
    title: "Limitation of Liability",
    body: "Sunday Fit's liability for any claim arising from an order is limited to the total amount paid for that order.",
  },
  {
    id: "governing-law",
    num: "06",
    title: "Governing Law",
    body: "These terms are governed by the laws of India, with exclusive jurisdiction in the courts of Bengaluru, Karnataka.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      <Header />

      <main className="mx-auto max-w-5xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36">
        <div className="mb-10 border-b border-[#E4DDD0] pb-6">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
            Legal
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-normal">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-xs text-[#4A5568]">
            Last updated: December 21, 2026
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Sticky Contents */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-[6px] border border-[#E4DDD0] bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4A5568]">
                Contents
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="text-[#14213D] hover:text-[#D95D24] transition-colors"
                    >
                      {s.num}. {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Readable Content */}
          <div className="lg:col-span-8 max-w-prose space-y-8">
            {SECTIONS.map((s) => (
              <section
                key={s.id}
                id={s.id}
                className="rounded-[6px] border border-[#E4DDD0] bg-white p-6 sm:p-8"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D95D24]">
                  Section {s.num}
                </p>
                <h2 className="mt-1 font-display text-2xl font-medium">
                  {s.title}
                </h2>
                <p className="mt-4 text-sm text-[#4A5568] leading-relaxed">
                  {s.body}
                </p>
              </section>
            ))}

            {/* Contact Box */}
            <div className="rounded-[6px] border border-[#E4DDD0] bg-[#14213D] p-6 text-[#F5F0E6]">
              <h3 className="font-display text-2xl font-normal">
                Need clarification on our terms?
              </h3>
              <p className="mt-1.5 text-xs text-[#F5F0E6]/80">
                Contact us at support@sundayfit.in.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-block rounded-[6px] bg-[#D95D24] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
