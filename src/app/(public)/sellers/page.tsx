import Link from "next/link";
import { Search, Store, ChevronRight } from "lucide-react";
import { getAllSellers } from "@/lib/queries";
import SellerCard from "@/components/shared/SellerCard";

export const dynamic = "force-dynamic";
export const metadata = { title: "All sellers" };

export default async function SellersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const sp = await searchParams;
  const q = sp.q?.trim() || null;
  const sellers = await getAllSellers(q);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="flex items-center gap-1.5 text-sm text-ink-muted">
        <Link href="/" className="hover:text-primary-700">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-ink">Sellers</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Trusted stores</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">All sellers</h1>
          <p className="mt-1 text-ink-muted">
            {sellers.length} {sellers.length === 1 ? "store" : "stores"}
            {q ? ` found for "${q}"` : " selling on AgriConnect"}
          </p>
        </div>

        <form className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search store or location..."
            className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-100"
          />
        </form>
      </div>

      {sellers.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <Store className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink">No sellers found</p>
          <p className="mt-1 text-sm text-ink-muted">Try a different name or location.</p>
          {q && (
            <Link href="/sellers" className="mt-4 inline-block text-sm font-semibold text-primary-700 hover:underline">
              Clear search
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sellers.map((s) => (
            <SellerCard key={s.id} s={s} />
          ))}
        </div>
      )}
    </main>
  );
}