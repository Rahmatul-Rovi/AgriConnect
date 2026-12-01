import Link from "next/link";
import { Search, ArrowRight, BadgeCheck, Leaf, ShieldCheck, Truck } from "lucide-react";

interface Props {
  sellers: number;
  products: number;
  categories: number;
}

const quickCategories = [
  { emoji: "🌾", label: "Rice & Grains" },
  { emoji: "🥬", label: "Vegetables" },
  { emoji: "🍎", label: "Fruits" },
  { emoji: "🐟", label: "Fish & Meat" },
];

export default function Hero({ sellers, products, categories }: Props) {
  const stats = [
    { value: `${sellers}+`, label: "Verified Sellers" },
    { value: `${products}+`, label: "Fresh Products" },
    { value: `${categories}`, label: "Categories" },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary-50/90 via-primary-50/40 to-white">
      {/* Subtle Background Grid & Glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(16, 185, 129, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 185, 129, 0.08) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      <div className="pointer-events-none absolute -top-32 right-0 h-[28rem] w-[28rem] rounded-full bg-primary-200/35 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-[22rem] w-[22rem] rounded-full bg-accent-200/25 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 lg:pb-28 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* LEFT COLUMN (7 Cols) */}
          <div className="lg:col-span-7">
            {/* Top Pill Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-primary-700 shadow-sm sm:text-sm">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-primary-600">
                <Leaf className="h-3.5 w-3.5" />
              </span>
              100% Direct From Farmers &amp; Verified Suppliers
            </div>

            {/* Main Heading */}
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[3.4rem] lg:leading-[1.12]">
              Fresh Harvest From Farm,{" "}
              <span className="text-primary-600">Delivered Straight</span> to Your Door.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Discover authentic agricultural products from trusted local farmers and sellers across Bangladesh—at fair, transparent wholesale &amp; retail prices.
            </p>

            {/* HomeQuest Style Elevated Search Box */}
            <form
              action="/products"
              className="mt-8 rounded-2xl border border-primary-100 bg-white p-2 shadow-xl shadow-primary-900/5 sm:flex sm:items-center sm:gap-2"
            >
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />
                <input
                  name="q"
                  type="text"
                  placeholder="Search fresh rice, organic vegetables, river fish..."
                  className="w-full rounded-xl py-3.5 pl-12 pr-4 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none sm:text-base"
                />
              </div>
              <button
                type="submit"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-primary-600/20 transition-all hover:bg-primary-700 sm:mt-0 sm:w-auto sm:text-base"
              >
                Search Products
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Category Pills */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-ink-muted">Popular:</span>
              {quickCategories.map((cat) => (
                <Link
                  key={cat.label}
                  href={`/products?category=${encodeURIComponent(cat.label)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary-100 bg-white/80 px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                >
                  <span>{cat.emoji}</span>
                  {cat.label}
                </Link>
              ))}
            </div>

            {/* Clean Divider Stats */}
            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-primary-100 pt-7 sm:max-w-lg">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-extrabold text-ink sm:text-3xl">{s.value}</p>
                  <p className="mt-0.5 text-xs font-medium text-ink-muted sm:text-sm">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN - Visual Showcase Card (5 Cols) */}
          <div className="relative lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border-4 border-white bg-primary-100 shadow-2xl shadow-primary-950/10">
              {/* Replace src with your local image like /images/hero-farm.jpg if preferred */}
              <img
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80"
                alt="Fresh agricultural produce"
                className="h-[420px] w-full object-cover object-center sm:h-[460px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

              {/* Bottom Overlay Info inside Image */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl bg-white/95 p-3.5 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-ink">Fast Farm-to-Home Delivery</p>
                    <p className="text-[11px] text-ink-muted">Freshness checked before dispatch</p>
                  </div>
                </div>
                <Link
                  href="/products"
                  className="rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100"
                >
                  Explore
                </Link>
              </div>
            </div>

            {/* Top Floating Verified Badge */}
            <div className="absolute -left-5 top-6 hidden items-center gap-3 rounded-2xl border border-primary-100 bg-white px-4 py-3 shadow-xl shadow-black/5 sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 text-white">
                <BadgeCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">100% Verified Sellers</p>
                <p className="text-xs text-ink-muted">Admin approved &amp; trusted</p>
              </div>
            </div>

            {/* Right Floating Quality Tag */}
            <div className="absolute -right-4 top-1/2 hidden -translate-y-1/2 items-center gap-2 rounded-xl border border-primary-100 bg-white px-3.5 py-2.5 shadow-lg sm:flex">
              <ShieldCheck className="h-4 w-4 text-primary-600" />
              <span className="text-xs font-semibold text-ink">Fair Market Price</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}