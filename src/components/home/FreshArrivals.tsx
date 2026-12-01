import Link from "next/link";
import { Sprout, ArrowRight, Sparkles } from "lucide-react";
import ProductCard, { ProductRow } from "../shared/ProductCard";
import SectionHeading from "./SectionHeading";

export default function FreshArrivals({ products }: { products: ProductRow[] }) {
  return (
    <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
      <div className="rounded-3xl border border-primary-100/80 bg-gradient-to-b from-primary-50/55 via-primary-50/20 to-white p-6 shadow-sm sm:p-8 lg:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-primary-100/80 pb-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="New Harvest"
            title="Fresh arrivals"
            subtitle="Handpicked & newly listed items straight from verified farmers"
            href="/products"
            hrefLabel="All fresh items"
          />
        </div>

        {products.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-primary-200 bg-white/90 px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-100 text-primary-600">
              <Sprout className="h-7 w-7" />
            </div>
            <p className="mt-4 text-lg font-bold text-ink">No fresh arrivals right now</p>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ink-muted">
              New farm harvests are being added daily. Browse our complete marketplace to see available items.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-primary-600/20 transition-all hover:bg-primary-700"
            >
              Browse marketplace <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="group relative rounded-2xl border border-primary-100/80 bg-white p-1.5 shadow-md shadow-primary-950/[0.04] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-300 hover:shadow-xl hover:shadow-primary-900/10"
                >
                  {/* Top-left subtle Fresh tag */}
                  <span className="pointer-events-none absolute left-3.5 top-3.5 z-10 inline-flex items-center gap-1 rounded-full border border-primary-200/80 bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-primary-700 shadow-sm backdrop-blur-sm">
                    <Sparkles className="h-3 w-3 text-primary-600" />
                    Fresh
                  </span>

                  <div className="overflow-hidden rounded-xl">
                    <ProductCard p={p} />
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Quick CTA Bar */}
            <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl border border-primary-100/90 bg-white/85 px-5 py-4 text-sm sm:flex-row">
              <p className="font-medium text-ink-muted">
                Looking for bulk or daily kitchen essentials?{" "}
                <span className="font-semibold text-ink">Explore all listed harvests.</span>
              </p>
              <Link
                href="/products"
                className="group inline-flex items-center gap-1.5 font-bold text-primary-700 transition-colors hover:text-primary-800"
              >
                View full catalog
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}