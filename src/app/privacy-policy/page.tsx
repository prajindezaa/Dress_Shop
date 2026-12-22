import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const SECTIONS = [
  {
    id: "data-collected",
    num: "01",
    title: "Information We Collect",
    summary: "Only what is needed to process and deliver your order.",
    body: "Sunday Fit collects only the information necessary to process your orders, deliver parcels across India, and respond to customer support inquiries.",
  },
  {
    id: "data-use",
    num: "02",
    title: "How We Use Your Information",
    summary: "Used strictly for order updates and customer support.",
    body: "We do not sell your personal data to third parties. Payment details are processed securely through our payment partners, and your contact information is used solely for order updates.",
  },
  {
    id: "cookies",
    num: "03",
    title: "Cookies & Local Storage",
    summary: "Used to remember your shopping bag and recently viewed items.",
    body: "We use essential browser storage to keep your shopping bag and recently viewed products intact between visits.",
  },
  {
    id: "third-parties",
    num: "04",
    title: "Third-Party Services",
    summary: "Shared only with payment and courier partners to fulfil orders.",
    body: "Your shipping address and contact number are shared with our courier partners solely to deliver your parcel. Payment details are handled by our payment processors.",
  },
  {
    id: "retention-rights",
    num: "05",
    title: "Data Retention & Your Rights",
    summary: "You can request access, correction, or deletion at any time.",
    body: "We retain order records as required for tax and support purposes. You may email support@sundayfit.in to request access to, correction of, or deletion of your personal data.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      <Header />

      <main className="mx-auto max-w-5xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36">
        <div className="mb-10 border-b border-[#E4DDD0] pb-6">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
            Legal
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-normal">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-[#4A5568]">
            Last updated: December 21, 2026
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Sticky Table of Contents */}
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
          <div className="lg:col-span-8 max-w-prose space-y-10">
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
                <p className="mt-2 text-xs font-medium text-[#14213D] bg-[#F5F0E6] px-3 py-2 rounded-[4px]">
                  Summary: {s.summary}
                </p>
                <p className="mt-4 text-sm text-[#4A5568] leading-relaxed">
                  {s.body}
                </p>
              </section>
            ))}

            {/* Contact Box */}
            <div className="rounded-[6px] border border-[#E4DDD0] bg-[#14213D] p-6 text-[#F5F0E6]">
              <h3 className="font-display text-2xl font-normal">
                Questions about your privacy?
              </h3>
              <p className="mt-1.5 text-xs text-[#F5F0E6]/80">
                Reach out to our team at support@sundayfit.in.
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
