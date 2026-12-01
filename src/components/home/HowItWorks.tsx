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
          className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden border-t-2 border-dashed border-primary-200 md:block"
        />

        {steps.map(({ icon: Icon, title, desc }, i) => (
          <div
            key={title}
            className="group relative rounded-3xl border border-primary-100/80 bg-white p-8 shadow-lg shadow-primary-950/[0.03] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-300 hover:shadow-xl hover:shadow-primary-900/10"
          >
            {/* Subtle Watermark Step Number */}
            <span className="pointer-events-none absolute right-6 top-5 select-none text-6xl font-extrabold text-primary-50 transition-colors duration-300 group-hover:text-primary-100/80">
              0{i + 1}
            </span>

            {/* Icon Container */}
            <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 ring-4 ring-white transition-all duration-300 group-hover:bg-primary-600 group-hover:text-white group-hover:shadow-md group-hover:shadow-primary-600/25">
              <Icon className="h-6 w-6" />
            </div>

            {/* Step Pill */}
            <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-600">
              <span>Step 0{i + 1}</span>
              {i < steps.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 opacity-60 md:hidden" />
              )}
            </div>

            {/* Title & Description */}
            <h3 className="mt-1.5 text-xl font-bold text-ink transition-colors group-hover:text-primary-700">
              {title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}