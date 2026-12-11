import Link from "next/link";
import SectionHeading from "./SectionHeading";
import CategoryIcon from "@/components/shared/CategoryIcon";

export interface CategoryRow {
  slug: string;
  name: string;
  total: number;
}

export default function CategoryGrid({ categories }: { categories: CategoryRow[] }) {
  // Duplicate items so the right-to-left track loops seamlessly
  const loopCategories = [...categories, ...categories];

  return (
    <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
      <SectionHeading
        eyebrow="Categories"
        title="Shop by category"
        subtitle="Find exactly what you need across our farm & supplier catalog"
      />

      <div className="group relative mt-10 overflow-hidden py-3">
        {/* Soft edge fade masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-20" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-20" />

        <div className="flex w-max animate-category-marquee gap-4 group-hover:[animation-play-state:paused]">
          {loopCategories.map((c, idx) => (
            <Link
              key={`${c.slug}-${idx}`}
              href={`/products?category=${c.slug}`}
              className="group/card relative flex w-40 shrink-0 flex-col items-center rounded-3xl border border-primary-100/80 bg-white p-5 text-center shadow-sm shadow-primary-950/[0.03] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-300 hover:bg-gradient-to-b hover:from-primary-50/50 hover:to-white hover:shadow-xl hover:shadow-primary-900/10 sm:w-44"
            >
              <CategoryIcon
                slug={c.slug}
                size="md"
                className="transition-transform duration-300 group-hover/card:scale-110"
              />

              <p className="mt-3.5 line-clamp-1 text-sm font-bold text-ink transition-colors group-hover/card:text-primary-700">
                {c.name}
              </p>

              <span className="mt-1.5 inline-flex items-center rounded-full bg-primary-50/90 px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted transition-colors group-hover/card:bg-primary-100 group-hover/card:text-primary-700">
                {c.total} {c.total === 1 ? "item" : "items"}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}