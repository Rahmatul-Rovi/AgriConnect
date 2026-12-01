import Link from "next/link";
import { Search, ArrowRight, BadgeCheck, Leaf } from "lucide-react";

interface Props {
  sellers: number;
  products: number;
  categories: number;
}

const tiles = [
  { emoji: "🌾", label: "Rice & Grains" },
  { emoji: "🥬", label: "Vegetables" },
  { emoji: "🍎", label: "Fruits" },
  { emoji: "🐟", label: "Fish & Meat" },
];

export default function Hero({ sellers, products, categories }: Props) {
  const stats = [
    { value: `${sellers}+`, label: "Verified sellers" },
    { value: `${products}+`, label: "Products listed" },
    { value: `${categories}`, label: "Categories" },
  ];

  return (
    <section className="relative overflow-hidden bg-primary-900 text-white">
      {/* dotted pattern */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      {/* glow blobs */}
      <div className="pointer-events-none absolute -right-24 -top-32 h-[30rem] w-[30rem] rounded-full bg-primary-600/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-44 left-0 h-[26rem] w-[26rem] rounded-full bg-accent-500/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-28 pt-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pb-36 lg:pt-24">
        {/* LEFT */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm text-primary-100 ring-1 ring-white/15">
            <Leaf className="h-4 w-4 text-accent-400" />
            Direct from farmers &amp; suppliers
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Fresh from the farm,
            <br />
            <span className="bg-gradient-to-r from-accent-300 to-accent-500 bg-clip-text text-transparent">
              straight to your door.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-primary-200">
            Buy agricultural products from many trusted sellers in one marketplace, at fair and transparent prices.
          </p>

          <form action="/products" className="mt-8 flex max-w-xl gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-black/20">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />
              <input
                name="q"
                placeholder="Search rice, vegetables, fish..."
                className="w-full rounded-xl py-3 pl-11 pr-3 text-ink placeholder:text-ink-muted/60 focus:outline-none"
              />
            </div>
            <button className="rounded-xl bg-primary-600 px-6 font-semibold text-white transition-colors hover:bg-primary-700">
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 font-semibold text-accent-300 hover:text-accent-400"
            >
              Browse all products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <dl className="mt-10 flex gap-10 border-t border-white/10 pt-8">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="text-3xl font-bold text-accent-400">{s.value}</dt>
                <dd className="mt-0.5 text-sm text-primary-300">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* RIGHT */}
        <div className="relative hidden lg:block">
          <div className="grid grid-cols-2 gap-4">
            {tiles.map((t, i) => (
              <div
                key={t.label}
                className={`rounded-3xl bg-white/10 p-6 ring-1 ring-white/15 backdrop-blur transition-transform hover:-translate-y-1 ${
                  i % 2 ? "translate-y-8" : ""
                }`}
              >
                <div className="text-6xl">{t.emoji}</div>
                <p className="mt-6 text-sm font-medium text-primary-100">{t.label}</p>
              </div>
            ))}
          </div>

          <div className="absolute -left-6 bottom-6 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-ink shadow-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-700">
              <BadgeCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Verified sellers</p>
              <p className="text-xs text-ink-muted">Approved by admin</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}