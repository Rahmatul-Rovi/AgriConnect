import Link from "next/link";
import { ArrowRight, Search, Store, ShieldCheck, TrendingUp, Truck, BadgePercent } from "lucide-react";
import { sql } from "../../lib/db";
import { categoryEmoji } from "../../lib/format";
import ProductCard, { type ProductRow } from "../../components/shared/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const categories = await sql`
    SELECT c.name, c.slug, COUNT(p.id)::int AS total
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id AND p.is_active
    GROUP BY c.id ORDER BY c.name`;

  const featured = (await sql`
    SELECT p.id, p.name, p.price, p.unit, p.stock, p.image_url,
           s.store_name, c.slug AS category_slug
    FROM products p
    JOIN sellers s ON s.id = p.seller_id AND s.status = 'approved'
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.is_active AND p.stock > 0
    ORDER BY p.created_at DESC
    LIMIT 8`) as ProductRow[];

  const [stats] = await sql`
    SELECT (SELECT COUNT(*) FROM sellers WHERE status='approved')::int AS sellers,
           (SELECT COUNT(*) FROM products WHERE is_active)::int AS products`;

  return (
    <main>
      {/* HERO */}
      <section className="relative overflow-hidden bg-primary-900 text-white">
        <div className="pointer-events-none absolute -right-20 -top-32 h-[28rem] w-[28rem] rounded-full bg-primary-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-10 h-[26rem] w-[26rem] rounded-full bg-accent-500/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm text-primary-100 ring-1 ring-white/15">
              <span className="h-2 w-2 rounded-full bg-accent-400" /> Direct from farmers &amp; suppliers
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-6xl">
              Fresh from the farm,
              <br />
              <span className="text-accent-400">straight to your door.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-primary-200">
              Buy agricultural products from many trusted sellers in one marketplace, at fair and transparent prices.
            </p>

            <form action="/products" className="mt-8 flex max-w-xl gap-2 rounded-2xl bg-white p-2 shadow-xl">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />
                <input
                  name="q"
                  placeholder="What are you looking for?"
                  className="w-full rounded-xl py-3 pl-11 pr-3 text-ink placeholder:text-ink-muted/60 focus:outline-none"
                />
              </div>
              <button className="rounded-xl bg-primary-600 px-6 font-semibold text-white hover:bg-primary-700">
                Search
              </button>
            </form>

            <div className="mt-10 flex gap-10">
              <div>
                <p className="text-3xl font-bold text-accent-400">{stats.sellers}+</p>
                <p className="text-sm text-primary-300">Verified sellers</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-accent-400">{stats.products}+</p>
                <p className="text-sm text-primary-300">Products listed</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-accent-400">{categories.length}</p>
                <p className="text-sm text-primary-300">Categories</p>
              </div>
            </div>
          </div>

          <div className="hidden grid-cols-2 gap-4 lg:grid">
            {["🌾", "🥬", "🍎", "🐟"].map((e, i) => (
              <div
                key={e}
                className={`flex aspect-square items-center justify-center rounded-3xl bg-white/10 text-7xl ring-1 ring-white/15 backdrop-blur ${
                  i % 2 ? "translate-y-6" : ""
                }`}
              >
                {e}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="mx-auto -mt-8 max-w-7xl px-4 sm:px-6">
        <div className="relative grid gap-4 rounded-2xl border border-line bg-white p-6 shadow-lg shadow-primary-900/5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Store, t: "Many sellers", d: "One cart, many stores" },
            { icon: BadgePercent, t: "Fair prices", d: "Less middlemen" },
            { icon: ShieldCheck, t: "Approved vendors", d: "Every seller is verified" },
            { icon: Truck, t: "Cash on delivery", d: "Pay when you receive" },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{t}</p>
                <p className="text-xs text-ink-muted">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">Shop by category</h2>
            <p className="mt-1 text-ink-muted">Find exactly what you need</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/products?category=${c.slug}`}
              className="group rounded-2xl border border-line bg-white p-5 text-center transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md"
            >
              <div className="text-4xl transition-transform group-hover:scale-110">{categoryEmoji(c.slug)}</div>
              <p className="mt-3 text-sm font-semibold text-ink">{c.name}</p>
              <p className="text-xs text-ink-muted">{c.total} items</p>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">Fresh arrivals</h2>
            <p className="mt-1 text-ink-muted">Latest products from our sellers</p>
          </div>
          <Link href="/products" className="flex items-center gap-1 text-sm font-semibold text-primary-700 hover:underline">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-12 text-center text-ink-muted">
            No products yet. Sellers will list their products soon.
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-ink sm:text-3xl">How AgriConnect works</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { n: "01", t: "Browse the marketplace", d: "Search products from many independent sellers in one place." },
            { n: "02", t: "Add to cart & checkout", d: "Mix products from different stores and place a single order." },
            { n: "03", t: "Receive at your door", d: "Each seller prepares and ships their part of your order." },
          ].map((s) => (
            <div key={s.n} className="rounded-2xl border border-line bg-white p-7">
              <span className="text-4xl font-bold text-primary-200">{s.n}</span>
              <p className="mt-3 text-lg font-semibold text-ink">{s.t}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SELLER CTA */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-800 to-primary-950 p-10 text-white sm:p-14">
          <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full bg-accent-500/25 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent-400">
                <TrendingUp className="h-4 w-4" /> For farmers &amp; suppliers
              </span>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Start selling on AgriConnect</h2>
              <p className="mt-3 max-w-xl text-primary-200">
                Get your own store, manage stock and orders, and see your sales, expenses and profit on one dashboard.
              </p>
            </div>
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-400 px-7 py-3.5 font-semibold text-primary-950 shadow-lg hover:bg-accent-300"
            >
              Open your store <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}