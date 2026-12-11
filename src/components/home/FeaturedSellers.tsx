import Link from "next/link";
import { MapPin, Package, ArrowUpRight, BadgeCheck } from "lucide-react";
import type { FeaturedSeller } from "@/lib/queries";
import SectionHeading from "./SectionHeading";

export default function FeaturedSellers({ sellers }: { sellers: FeaturedSeller[] }) {
  if (sellers.length === 0) return null;

  return (
   <section
  id="sellers"
  className="mx-auto mt-24 max-w-7xl px-4 sm:px-6"
>
      <SectionHeading
        eyebrow="Trusted stores"
        title="Meet our sellers"
        subtitle="Farmers and suppliers who sell directly on AgriConnect"
      />

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sellers.map((s) => (
          <Link
            key={s.id}
            href={`/products?seller=${s.id}`}
            className="group relative overflow-hidden rounded-3xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary-300 hover:shadow-xl hover:shadow-primary-900/10"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary-50 transition-transform duration-500 group-hover:scale-150" />

            <div className="relative flex items-start gap-4">
              {s.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={s.logo_url}
                  alt={s.store_name}
                  className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-1 ring-black/5"
                />
              ) : (
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-800 text-2xl font-bold text-white">
                  {s.store_name.charAt(0).toUpperCase()}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-lg font-bold text-ink">
                  <span className="truncate">{s.store_name}</span>
                  <BadgeCheck className="h-5 w-5 shrink-0 text-primary-600" />
                </p>
                {s.address && (
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-muted">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{s.address}</span>
                  </p>
                )}
              </div>
            </div>

            <p className="relative mt-4 line-clamp-2 min-h-10 text-sm leading-relaxed text-ink-muted">
              {s.description || "Fresh products directly from the source, sold on AgriConnect."}
            </p>

            <div className="relative mt-5 flex items-center justify-between border-t border-line pt-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
                <Package className="h-3.5 w-3.5" />
                {s.products} {s.products === 1 ? "product" : "products"}
              </span>
              <span className="flex items-center gap-1 text-sm font-semibold text-primary-700 transition-all group-hover:gap-2">
                Visit store <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}