import Link from "next/link";
import SectionHeading from "./SectionHeading";
import { CategoryRow } from "@/src/lib/queries";
import { categoryEmoji } from "@/src/lib/format";

export default function CategoryGrid({ categories }: { categories: CategoryRow[] }) {
  return (
    <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
      <SectionHeading
        eyebrow="Categories"
        title="Shop by category"
        subtitle="Find exactly what you need"
        href="/products"
      />

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/products?category=${c.slug}`}
            className="group rounded-2xl border border-line bg-white p-5 text-center transition-all hover:-translate-y-1 hover:border-primary-300 hover:shadow-lg hover:shadow-primary-900/5"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-4xl transition-transform group-hover:scale-110">
              {categoryEmoji(c.slug)}
            </div>
            <p className="mt-3 text-sm font-semibold text-ink">{c.name}</p>
            <p className="text-xs text-ink-muted">{c.total} items</p>
          </Link>
        ))}
      </div>
    </section>
  );
}