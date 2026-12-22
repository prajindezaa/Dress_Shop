"use client";

import { OFFERS_MARQUEE } from "@/data/catalog";

export function OffersMarquee() {
  const items = [...OFFERS_MARQUEE, ...OFFERS_MARQUEE];

  return (
    <div className="border-y border-[#E3DFD6] bg-[#111111] py-3.5 text-[#F7F5F0] overflow-hidden">
      <div className="animate-marquee flex items-center gap-10 whitespace-nowrap">
        {items.map((offer, idx) => (
          <div key={`${offer}-${idx}`} className="flex items-center gap-10">
            <span className="text-xs uppercase tracking-[0.2em] font-medium">
              {offer}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#D94E28]" aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}
