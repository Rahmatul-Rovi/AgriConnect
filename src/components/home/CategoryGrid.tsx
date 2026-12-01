import Link from "next/link";
import SectionHeading from "./SectionHeading";
import { categoryEmoji } from "@/lib/format";

export interface CategoryRow {
  slug: string;
  name: string;
  total: number;
}

export default function CategoryGrid({ categories }: { categories: CategoryRow[] }) {
  return (
    <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
      <SectionHeading
        eyebrow="Categories"
        title="Shop by category"
        subtitle="Find exactly what you need across our farm & supplier catalog"
        href="/products"
      />

      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/products?category=${c.slug}`}
            className="group relative flex flex-col items-center rounded-3xl border border-primary-100/80 bg-white p-5 text-center shadow-sm shadow-primary-950/[0.03] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-300 hover:bg-gradient-to-b hover:from-primary-50/40 hover:to-white hover:shadow-xl hover:shadow-primary-900/10"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-primary-100/80 bg-primary-50/90 text-4xl shadow-inner transition-all duration-300 group-hover:scale-110 group-hover:border-primary-200 group-hover:bg-primary-100/80">
              {categoryEmoji(c.slug)}
            </div>

            <p className="mt-3.5 line-clamp-1 text-sm font-bold text-ink transition-colors group-hover:text-primary-700">
              {c.name}
            </p>

            <span className="mt-1.5 inline-flex items-center rounded-full bg-primary-50/80 px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted transition-colors group-hover:bg-primary-100 group-hover:text-primary-700">
              {c.total} {c.total === 1 ? "item" : "items"}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}