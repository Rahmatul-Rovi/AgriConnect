import { Search, ShoppingCart, PackageCheck, ArrowRight } from "lucide-react";
import SectionHeading from "./SectionHeading";

const steps = [
  {
    icon: Search,
    title: "Browse the marketplace",
    desc: "Explore fresh harvests and compare transparent prices from verified local farmers & sellers in one place.",
  },
  {
    icon: ShoppingCart,
    title: "Add to cart & checkout",
    desc: "Mix products from multiple trusted stores effortlessly and complete everything with a single checkout.",
  },
  {
    icon: PackageCheck,
    title: "Receive at your door",
    desc: "Sellers pack your fresh items with care and deliver them straight to your doorstep on time.",
  },
];

export default function HowItWorks() {
  return (
    <section className="relative mx-auto mt-24 max-w-7xl px-4 sm:px-6">
      <SectionHeading center eyebrow="Simple process" title="How AgriConnect works" />

      <div className="relative mt-14 grid gap-8 md:grid-cols-3">
        {/* Desktop Connecting Line between steps */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden border-t-2 border-dashed border-emerald-300 md:block"
        />

        {steps.map(({ icon: Icon, title, desc }, i) => (
          <div
            key={title}
            className="group relative overflow-hidden rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 via-green-50/70 to-emerald-100/50 p-8 shadow-lg shadow-emerald-950/[0.05] transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-400 hover:from-emerald-100/90 hover:to-green-100/80 hover:shadow-xl hover:shadow-emerald-900/15"
          >
            {/* Subtle Watermark Step Number */}
            <span className="pointer-events-none absolute right-6 top-5 select-none text-6xl font-extrabold text-emerald-200/60 transition-colors duration-300 group-hover:text-emerald-300/80">
              0{i + 1}
            </span>

            {/* Icon Container */}
            <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20 ring-4 ring-white/80 transition-all duration-300 group-hover:scale-105 group-hover:bg-emerald-700">
              <Icon className="h-6 w-6" />
            </div>

            {/* Step Pill */}
            <div className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-emerald-100/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <span>Step 0{i + 1}</span>
              {i < steps.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 opacity-70 md:hidden" />
              )}
            </div>

            {/* Title & Description */}
            <h3 className="mt-3 text-xl font-bold text-emerald-950 transition-colors group-hover:text-emerald-800">
              {title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-emerald-900/75">
              {desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}