import Link from "next/link";
import {
  Search,
  ArrowRight,
  Leaf,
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
    { value: `${sellers}+`, label: "Verified Sellers" },
    { value: `${products}+`, label: "Fresh Products" },
    { value: `${categories}`, label: "Categories" },
  ];

  return (
    <section className="relative overflow-hidden bg-emerald-950">
      {/* 1. Full Background Supermarket Fresh Produce Image */}
      <img
        src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1920&q=85"
        alt="Fresh vegetables aisle inside a modern supermarket"
        className="absolute inset-0 h-full w-full object-cover object-right"
      />

      {/* 2. Left Side Progressive Blur Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 backdrop-blur-md"
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.95) 45%, rgba(0,0,0,0) 75%)",
          maskImage:
            "linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.95) 45%, rgba(0,0,0,0) 75%)",
        }}
      />

      {/* 3. Left-to-Right Soft Light Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-emerald-50/85 to-transparent lg:via-white/75"
      />

      {/* Main Content Container */}
      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 lg:pb-28 lg:pt-20">
        <div className="max-w-2xl">
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm backdrop-blur-sm sm:text-sm">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Leaf className="h-3.5 w-3.5" />
            </span>
            100% Direct From Farmers &amp; Verified Suppliers
          </div>

          {/* Main Heading */}
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.12]">
            Fresh Harvest From Farm,{" "}
            <span className="text-emerald-600">Delivered Straight</span> to Your Door.
          </h1>

          <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
            Discover authentic agricultural products from trusted local farmers and sellers across Bangladesh—at fair, transparent wholesale &amp; retail prices.
          </p>

          {/* Elevated Search Box */}
          <form
            action="/products"
            className="mt-8 rounded-2xl border border-emerald-200/80 bg-white/95 p-2 shadow-xl shadow-emerald-950/10 backdrop-blur-md sm:flex sm:items-center sm:gap-2"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                name="q"
                type="text"
                placeholder="Search fresh rice, organic vegetables, river fish..."
                className="w-full rounded-xl bg-transparent py-3.5 pl-12 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
              />
            </div>
            <button
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/25 transition-all hover:bg-emerald-700 sm:mt-0 sm:w-auto sm:text-base"
            >
              Search Products
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Category Pills with Clean Vector Icons */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Popular:</span>
            {quickCategories.map(({ icon: Icon, label }) => (
              <Link
                key={label}
                href={`/products?category=${encodeURIComponent(label)}`}
                className="group inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-slate-800 shadow-sm backdrop-blur-sm transition-all hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
              >
                <Icon className="h-3.5 w-3.5 text-emerald-600 transition-transform duration-200 group-hover:scale-110" />
                <span>{label}</span>
              </Link>
            ))}
          </div>

          {/* Clean Divider Stats */}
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