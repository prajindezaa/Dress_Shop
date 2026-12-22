import { Truck, RotateCcw, ShieldCheck } from "lucide-react";

const ITEMS = [
  {
    icon: Truck,
    title: "Free Shipping Above ₹999",
    subtitle: "Otherwise ₹79 · 3–7 business days",
  },
  {
    icon: RotateCcw,
    title: "7-Day Easy Returns",
    subtitle: "Return or exchange unworn items with tags",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    subtitle: "UPI, cards, net banking & cash on delivery",
  },
];

export function TrustStrip() {
  return (
    <section className="border-y border-[#E4DDD0] bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#E4DDD0] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-center gap-4 px-6 py-5">
              <Icon className="h-5 w-5 text-[#D95D24] shrink-0" strokeWidth={1.7} />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#14213D]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-[#4A5568]">{item.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
