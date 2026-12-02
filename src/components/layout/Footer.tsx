import Link from "next/link";
import { Sprout, ArrowUpRight, Leaf } from "lucide-react";

const marketplaceLinks = [
  { label: "All products", href: "/products" },
  { label: "Cart", href: "/cart" },
  { label: "My orders", href: "/orders" },
];

const sellerLinks = [
  { label: "Become a seller", href: "/become-seller" },
  { label: "Seller login", href: "/login" },
];

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-primary-200 bg-gradient-to-br from-primary-100/95 via-primary-100/75 to-primary-200/60 text-ink">
      {/* Subtle Organic Dot Pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage: "radial-gradient(rgba(16, 185, 129, 0.35) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      {/* Soft Ambient Glows */}
      <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary-300/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-accent-300/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand Info */}
          <div className="md:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-ink"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white shadow-md shadow-primary-600/25">
                <Sprout className="h-5 w-5" />
              </span>
              <span>
                Agri<span className="text-primary-700">Connect</span>
              </span>
            </Link>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/80">
              A multi-vendor agricultural marketplace connecting farmers, suppliers, and buyers at fair prices—complete with built-in business tools for every seller.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary-300/80 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-primary-800 shadow-sm backdrop-blur-sm">
              <Leaf className="h-3.5 w-3.5 text-primary-600" />
              Fresh farm-to-door marketplace
            </div>
          </div>

          {/* Marketplace Links */}
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-primary-900">
              Marketplace
            </p>
            <ul className="mt-4 space-y-3 text-sm font-medium text-ink/80">
              {marketplaceLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1 transition-colors hover:text-primary-800"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Seller Links */}
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-primary-900">
              Sell with us
            </p>
            <ul className="mt-4 space-y-3 text-sm font-medium text-ink/80">
              {sellerLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1 transition-colors hover:text-primary-800"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Distinct Tinted Bottom Bar */}
      <div className="relative border-t border-primary-200/90 bg-primary-200/45 py-5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs font-medium text-primary-900/80 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} AgriConnect. All rights reserved.</p>
          <p className="font-semibold text-primary-800"> Power Everyday Business</p>
        </div>
      </div>
    </footer>
  );
}