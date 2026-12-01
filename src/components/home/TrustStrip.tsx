import { Store, BadgePercent, ShieldCheck, Truck } from "lucide-react";

const items = [
  { icon: Store, title: "Many sellers", desc: "One cart, multiple stores" },
  { icon: BadgePercent, title: "Fair prices", desc: "Direct farm-to-home rates" },
  { icon: ShieldCheck, title: "Approved vendors", desc: "Every seller is verified" },
  { icon: Truck, title: "Cash on delivery", desc: "Pay safely upon receiving" },
];

export default function TrustStrip() {
  return (
    <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-4 sm:px-6 lg:-mt-12">
      <div className="grid gap-6 rounded-3xl border border-primary-100/80 bg-white/95 p-6 shadow-xl shadow-primary-950/[0.05] backdrop-blur-md sm:grid-cols-2 sm:p-7 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-primary-100/80">
        {items.map(({ icon: Icon, title, desc }, i) => (
          <div
            key={title}
            className={`group flex items-center gap-4 transition-transform duration-200 hover:-translate-y-0.5 ${
              i !== 0 ? "lg:pl-7" : ""
            } ${i !== items.length - 1 ? "lg:pr-7" : ""}`}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 transition-colors duration-300 group-hover:bg-primary-600 group-hover:text-white group-hover:shadow-md group-hover:shadow-primary-600/20">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink transition-colors group-hover:text-primary-700">
                {title}
              </p>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}