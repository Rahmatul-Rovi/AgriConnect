import { Search, ShoppingCart, PackageCheck } from "lucide-react";
import SectionHeading from "./SectionHeading";

const steps = [
  { icon: Search, title: "Browse the marketplace", desc: "Search products from many independent sellers in one place." },
  { icon: ShoppingCart, title: "Add to cart & checkout", desc: "Mix products from different stores and place a single order." },
  { icon: PackageCheck, title: "Receive at your door", desc: "Each seller prepares and ships their part of your order." },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
      <SectionHeading center eyebrow="Simple process" title="How AgriConnect works" />

      <div className="relative mt-12 grid gap-6 md:grid-cols-3">
        {steps.map(({ icon: Icon, title, desc }, i) => (
          <div key={title} className="relative rounded-2xl border border-line bg-white p-7">
            <span className="absolute right-6 top-5 text-5xl font-bold text-primary-100">0{i + 1}</span>
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-white">
              <Icon className="h-6 w-6" />
            </span>
            <p className="mt-5 text-lg font-semibold text-ink">{title}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}