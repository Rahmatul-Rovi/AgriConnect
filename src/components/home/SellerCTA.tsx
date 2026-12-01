import Link from "next/link";
import { ArrowRight, TrendingUp, Check } from "lucide-react";

const perks = ["Your own store page", "Stock & order management", "Sales, expense & profit tracking"];

export default function SellerCTA() {
  return (
    <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-800 to-primary-950 p-10 text-white sm:p-14">
        <div className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 rounded-full bg-accent-500/25 blur-3xl" />

        <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent-400">
              <TrendingUp className="h-4 w-4" /> For farmers &amp; suppliers
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Start selling on AgriConnect</h2>
            <ul className="mt-5 space-y-2.5">
              {perks.map((p) => (
                <li key={p} className="flex items-center gap-2.5 text-primary-100">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-400 text-primary-950">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-400 px-7 py-3.5 font-semibold text-primary-950 shadow-lg transition-colors hover:bg-accent-300"
          >
            Open your store <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}