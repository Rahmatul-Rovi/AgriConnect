import { Store, BadgePercent, ShieldCheck, Truck } from "lucide-react";

const items = [
  { icon: Store, title: "Many sellers", desc: "One cart, many stores" },
  { icon: BadgePercent, title: "Fair prices", desc: "Fewer middlemen" },
  { icon: ShieldCheck, title: "Approved vendors", desc: "Every seller is verified" },
  { icon: Truck, title: "Cash on delivery", desc: "Pay when you receive" },
];

export default function TrustStrip() {
  return (
    <section className="relative z-10 mx-auto -mt-14 max-w-7xl px-4 sm:px-6">
      <div className="grid gap-5 rounded-2xl border border-line bg-white p-6 shadow-xl shadow-primary-900/10 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
              <Icon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">{title}</p>
              <p className="text-xs text-ink-muted">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}