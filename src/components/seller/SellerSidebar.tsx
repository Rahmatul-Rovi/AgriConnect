"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { LayoutDashboard, Package, ClipboardList, Wallet, Settings, Sprout, ExternalLink } from "lucide-react";
import LogoutButton from "@/components/shared/LogoutButton";

const nav = [
  { href: "/seller", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/seller/products", label: "Products", icon: Package },
  { href: "/seller/orders", label: "Orders", icon: ClipboardList },
  { href: "/seller/finance", label: "Finance", icon: Wallet },
  { href: "/seller/settings", label: "Store settings", icon: Settings },
];

export default function SellerSidebar({ storeName, logoUrl }: { storeName: string; logoUrl: string | null }) {
  const pathname = usePathname();
  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

  return (
    <aside className="bg-primary-950 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      {/* Brand */}
      <div className="flex items-center justify-between gap-3 px-4 py-4 lg:px-5 lg:py-6">
        <div className="flex min-w-0 items-center gap-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={storeName} className="h-10 w-10 shrink-0 rounded-xl object-cover" />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-400 text-primary-950">
              <Sprout className="h-5 w-5" />
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-semibold">{storeName}</p>
            <p className="text-xs text-primary-300">Seller dashboard</p>
          </div>
        </div>

        {/* mobile actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/" className="rounded-lg bg-white/10 p-2 hover:bg-white/20" aria-label="Marketplace">
            <ExternalLink className="h-4 w-4" />
          </Link>
          <LogoutButton />
        </div>
      </div>

      {/* Nav */}
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {nav.map(({ href, label, icon: Icon, exact }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
              isActive(href, exact)
                ? "bg-white/12 text-white ring-1 ring-white/10"
                : "text-primary-200 hover:bg-white/8 hover:text-white"
            )}
          >
            <Icon className={clsx("h-5 w-5", isActive(href, exact) && "text-accent-400")} />
            {label}
          </Link>
        ))}
      </nav>

      {/* Desktop footer */}
      <div className="hidden space-y-3 border-t border-white/10 p-4 lg:block">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-primary-200 hover:bg-white/8 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" /> View marketplace
        </Link>
        <LogoutButton />
      </div>
    </aside>
  );
}