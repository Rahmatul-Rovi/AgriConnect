import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { FeaturedSeller } from "@/lib/queries";
import SectionHeading from "./SectionHeading";
import SellerCard from "@/components/shared/SellerCard";

export default function FeaturedSellers({ sellers, total }: { sellers: FeaturedSeller[]; total: number }) {

  if (sellers.length === 0) return null;

  const more = total - sellers.length;

  return (
    <section id="sellers" className="mx-auto mt-24 max-w-7xl scroll-mt-24 px-4 sm:px-6">
      <SectionHeading
        eyebrow="Trusted stores"
        title="Meet our sellers"
        subtitle="Farmers and suppliers who sell directly on AgriConnect"
        href="/sellers"
        hrefLabel="See all sellers"
      />

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sellers.map((s) => (
          <SellerCard key={s.id} s={s} />
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <Link
          href="/sellers"
          className="group inline-flex items-center gap-2 rounded-xl border border-primary-200 bg-white px-7 py-3.5 text-sm font-semibold text-primary-800 shadow-sm transition-all hover:border-primary-400 hover:bg-primary-50 hover:shadow-md"
        >
          {more > 0 ? `See all ${total} sellers` : "See all sellers"}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}