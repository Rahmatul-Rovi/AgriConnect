import Link from "next/link";
import { ArrowRight, TrendingUp, Check, Store, BarChart3, ShieldCheck } from "lucide-react";

const perks = [
  "Your own dedicated digital store page",
  "Easy stock, pricing & order management",
  "Built-in sales, expense & profit tracking",
];

export default function SellerCTA() {
  return (
    <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl border border-primary-200/80 bg-gradient-to-br from-primary-50/95 via-primary-50/50 to-white p-8 shadow-xl shadow-primary-950/[0.04] sm:p-12 lg:p-14">
        {/* Subtle Dot Pattern & Soft Glows */}
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage: "radial-gradient(rgba(16, 185, 129, 0.25) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="pointer-events-none absolute -right-16 -top-16 h-80 w-80 rounded-full bg-primary-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-accent-200/30 blur-3xl" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          {/* LEFT CONTENT */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-primary-700 shadow-sm sm:text-sm">
              <TrendingUp className="h-4 w-4 text-primary-600" />
              For farmers &amp; agricultural suppliers
            </span>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Grow your agri-business on{" "}
              <span className="text-primary-600">AgriConnect</span>
            </h2>

            <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-muted">
              Reach thousands of direct buyers across the country without middlemen. Set up your shop in minutes and manage everything from one dashboard.
            </p>

            {/* Perks List */}
            <ul className="mt-6 space-y-3">
              {perks.map((p) => (
                <li key={p} className="flex items-center gap-3 text-sm font-medium text-ink sm:text-base">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/become-seller"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary-600/20 transition-all hover:bg-primary-700 sm:text-base"
              >
                Open your store
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted sm:text-sm">
                <ShieldCheck className="h-4 w-4 text-primary-600" />
                Free registration • Fast admin approval
              </span>
            </div>
          </div>

          {/* RIGHT VISUAL SELLER PREVIEW CARD */}
          <div className="relative hidden lg:block">
            <div className="rounded-2xl border border-primary-100 bg-white/95 p-6 shadow-xl shadow-primary-950/5 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-primary-50 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                    <Store className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-ink">Seller Dashboard</p>
                    <p className="text-xs text-ink-muted">Real-time store analytics</p>
                  </div>
                </div>
                <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700">
                  Verified Store
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3.5">
                <div className="rounded-xl border border-primary-100/70 bg-primary-50/40 p-4">
                  <p className="text-xs font-medium text-ink-muted">Zero Commission</p>
                  <p className="mt-1 text-xl font-extrabold text-primary-700">100% Profit</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">Direct buyer payments</p>
                </div>

                <div className="rounded-xl border border-primary-100/70 bg-primary-50/40 p-4">
                  <p className="text-xs font-medium text-ink-muted">Smart Tracking</p>
                  <div className="mt-1 flex items-center gap-1.5 text-xl font-extrabold text-ink">
                    <BarChart3 className="h-5 w-5 text-primary-600" />
                    <span>Live P&amp;L</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-ink-muted">Sales &amp; expense logs</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}