"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  LayoutDashboard, Store, Users, Package, ClipboardList, Tags, Percent, Landmark, ShieldCheck, ExternalLink, FileCheck2,
} from "lucide-react";
import LogoutButton from "@/components/shared/LogoutButton";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/applications", label: "Applications", icon: FileCheck2, badge: true },
  { href: "/admin/sellers", label: "Sellers", icon: Store },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/commission", label: "Commission", icon: Percent },
  { href: "/admin/finance", label: "Settlements", icon: Landmark },
];

export default function AdminSidebar({ pending, name }: { pending: number; name: string }) {
  const pathname = usePathname();
  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

  return (
    <aside className="bg-primary-950 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-4 lg:px-5 lg:py-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-400 text-primary-950">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold">AgriConnect</p>
            <p className="truncate text-xs text-primary-300">Admin · {name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/" className="rounded-lg bg-white/10 p-2 hover:bg-white/20" aria-label="Marketplace">
            <ExternalLink className="h-4 w-4" />
          </Link>
          <LogoutButton />
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:pb-0">
        {nav.map(({ href, label, icon: Icon, exact, badge }) => (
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
            {badge && pending > 0 && (
              <span className="ml-auto rounded-full bg-accent-400 px-2 py-0.5 text-xs font-bold text-primary-950">
                {pending}
              </span>
            )}
          </Link>
        ))}
      </nav>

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