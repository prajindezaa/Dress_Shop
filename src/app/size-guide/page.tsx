"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

type Tab = "tops" | "pants" | "joggers";

const TOPS_IN = [
  { label: "Chest", values: [38, 40, 42, 44, 46] },
  { label: "Length", values: [27, 28, 29, 30, 31] },
  { label: "Shoulder", values: [17, 18, 19, 20, 21] },
];

const PANTS_IN = [
  { label: "Waist", values: [28, 30, 32, 34, 36, 38] },
  { label: "Inseam", values: [30, 30, 31, 31, 32, 32] },
];

const JOGGERS_IN = [
  { label: "Waist", values: ["28–30", "30–32", "32–34", "34–36", "36–38"] },
  { label: "Length", values: [39, 40, 40.5, 41, 41.5] },
];

const FITS = [
  { name: "Regular", desc: "Classic everyday cut with balanced room through the chest and waist." },
  { name: "Slim", desc: "Closer to the body with a clean, tapered line." },
  { name: "Relaxed", desc: "Extra ease through the shoulders and leg for effortless movement." },
  { name: "Oversized", desc: "Dropped shoulders and generous drape for a modern streetwear feel." },
];

function toUnit(val: number | string, unit: "in" | "cm"): string {
  if (typeof val === "string") {
    if (unit === "in") return val;
    return val
      .split("–")
      .map((n) => Math.round(Number(n) * 2.54))
      .join("–");
  }
  return unit === "in" ? String(val) : String(Math.round(val * 2.54));
}

export default function SizeGuidePage() {
  const [tab, setTab] = useState<Tab>("tops");
  const [unit, setUnit] = useState<"in" | "cm">("in");

  const headers =
    tab === "pants"
      ? ["28", "30", "32", "34", "36", "38"]
      : ["S", "M", "L", "XL", "XXL"];

  const rows =
    tab === "tops" ? TOPS_IN : tab === "pants" ? PANTS_IN : JOGGERS_IN;

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#14213D]">
      <Header />

      <main className="mx-auto max-w-5xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DDD0] pb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#D95D24] font-medium">
              Fit &amp; Measurements
            </p>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-normal">
              Size Guide
            </h1>
          </div>

          {/* Inch / cm Switch */}
          <div className="inline-flex rounded-[6px] border border-[#E4DDD0] bg-white p-1">
            {(["in", "cm"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`rounded-[4px] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  unit === u
                    ? "bg-[#14213D] text-[#F5F0E6]"
                    : "text-[#4A5568] hover:text-[#14213D]"
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 border-b border-[#E4DDD0] pb-4">
          {[
            { id: "tops", label: "Tops" },
            { id: "pants", label: "Pants" },
            { id: "joggers", label: "Joggers" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as Tab)}
              className={`rounded-[6px] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                tab === t.id
                  ? "bg-[#14213D] text-[#F5F0E6]"
                  : "border border-[#E4DDD0] bg-white text-[#14213D]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Readable Table with Sticky First Column */}
        <div className="mt-6 overflow-x-auto rounded-[6px] border border-[#E4DDD0] bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EFECE5] text-xs uppercase tracking-[0.14em]">
              <tr>
                <th className="sticky left-0 z-10 bg-[#EFECE5] px-4 py-3.5 font-semibold">
                  Measure ({unit})
                </th>
                {headers.map((h) => (
                  <th key={h} className="px-4 py-3.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-[#E4DDD0]">
                  <td className="sticky left-0 z-10 bg-white px-4 py-3.5 font-medium">
                    {row.label}
                  </td>
                  {row.values.map((v, i) => (
                    <td key={i} className="px-4 py-3.5 text-[#4A5568]">
                      {toUnit(v, unit)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Tip for Between Two Sizes */}
        <div className="mt-6 rounded-[6px] border border-[#D95D24]/30 bg-white p-5 text-sm">
          <span className="font-semibold text-[#D95D24]">Between two sizes? </span>
          <span className="text-[#4A5568]">
            Size down for a closer fit, or size up for a relaxed Sunday drape.
          </span>
        </div>

        {/* How-to-Measure Drawings & Fit Explanation */}
        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-[6px] border border-[#E4DDD0] bg-white p-6">
            <h2 className="font-display text-2xl font-medium">How to Measure</h2>
            <svg
              viewBox="0 0 200 180"
              className="mt-4 w-full max-w-[220px] text-[#14213D]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M60 30 L80 20 L120 20 L140 30 L165 55 L145 75 L135 65 L135 155 L65 155 L65 65 L55 75 L35 55 Z" />
              <line x1="65" y1="75" x2="135" y2="75" stroke="#D95D24" strokeDasharray="3 3" />
              <text x="100" y="70" textAnchor="middle" fill="#D95D24" fontSize="9" stroke="none">
                CHEST
              </text>
              <line x1="145" y1="22" x2="145" y2="155" stroke="#14213D" strokeDasharray="3 3" />
              <text x="155" y="95" fill="#14213D" fontSize="9" stroke="none">
                LENGTH
              </text>
            </svg>
            <p className="mt-3 text-xs text-[#4A5568] leading-relaxed">
              Measure flat across the chest 1 inch below the armhole, and from
              the highest shoulder point to the hem.
            </p>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-medium mb-4">
              Fit Guide
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {FITS.map((fit) => (
                <div
                  key={fit.name}
                  className="rounded-[6px] border border-[#E4DDD0] bg-white p-5"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D95D24]">
                    {fit.name}
                  </p>
                  <p className="mt-1.5 text-xs text-[#4A5568] leading-relaxed">
                    {fit.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
