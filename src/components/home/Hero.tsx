import Link from "next/link";
import {
  ArrowRight,
  Store,
  ShoppingBag,
  Wheat,
  Carrot,
  Apple,
  Fish,
} from "lucide-react";

interface Props {
  sellers: number;
  products: number;
  categories: number;
}

const quickCategories = [
  { icon: Wheat, label: "Rice & Grains" },
  { icon: Carrot, label: "Vegetables" },
  { icon: Apple, label: "Fruits" },
  { icon: Fish, label: "Fish & Meat" },
];

export default function Hero({ sellers, products, categories }: Props) {
  const stats = [
    { value: `${sellers}+`, label: "Active Seller Shops" },
    { value: `${products}+`, label: "Listed Products" },
    { value: `${categories}+`, label: "Categories" },
  ];

  return (
    <section className="relative overflow-hidden bg-sky-50">
      {/* 1. Background Image (Your Custom Banner Image) */}
      <img
        src="/images/hero-banner.jpeg"
        alt="Vibrant multi-vendor marketplace with fresh rice, spices, vegetables, fruits, fish, and meat"
        className="absolute inset-0 h-full w-full object-cover object-right"
      />

      {/* 2. Subtle Gradient Overlay (Only for small/mobile screens so text stays readable over image) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent lg:from-white/50 lg:via-transparent lg:to-transparent"
      />

      {/* Main Content Container (Left Aligned) */}
      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:pb-28 lg:pt-24">
        <div className="max-w-2xl">
          {/* Top Multi-Seller Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm backdrop-blur-sm sm:text-sm">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Store className="h-3.5 w-3.5" />
            </span>
            Trusted Multi-Seller Marketplace Across Bangladesh
          </div>

          {/* Main Heading */}
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.12]">
            Shop From Hundreds of{" "}
            <span className="text-emerald-600">Trusted Local Stores</span> in
            One Place.
          </h1>

          {/* Subtitle */}
          <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
            Explore authentic products directly from verified sellers and
            independent shops—compare prices, pick your favorite store, and
            order with confidence.
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition-all hover:bg-emerald-700 hover:shadow-emerald-600/35 sm:text-base"
            >
              <ShoppingBag className="h-4 w-4" />
              Explore All Products
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="#sellers"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/95 px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur-sm transition-all hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700 sm:text-base"
            >
              <Store className="h-4 w-4 text-emerald-600" />
              Browse Seller Shops
            </Link>
          </div>

          {/* Quick Category Pills */}
          <div className="mt-7 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">
              Popular Categories:
            </span>
            {quickCategories.map(({ icon: Icon, label }) => (
              <Link
                key={label}
                href={`/products?category=${encodeURIComponent(label)}`}
                className="group inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-slate-800 shadow-sm backdrop-blur-sm transition-all hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
              >
                <Icon className="h-3.5 w-3.5 text-emerald-600 transition-transform duration-200 group-hover:scale-110" />
                <span>{label}</span>
              </Link>
            ))}
          </div>

          {/* Marketplace Stats */}
          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-900/10 pt-7 sm:max-w-lg">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {s.value}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-700 sm:text-sm">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}