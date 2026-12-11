"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { LayoutDashboard, ShoppingBag, Bell, UserRound, Store, ExternalLink } from "lucide-react";
import Avatar from "@/components/shared/Avatar";
import LogoutButton from "@/components/shared/LogoutButton";

export default function CustomerSidebar({
  name,
  avatarUrl,
  role,
  unread,
}: {
  name: string;
  avatarUrl: string | null;
  role: "seller" | "customer";
  unread: number;
}) {
  const pathname = usePathname();

  const nav = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/notifications", label: "Notifications", icon: Bell, badge: unread },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ];

  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

  return (
    <aside className="bg-primary-950 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-4 lg:px-5 lg:py-6">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={name} src={avatarUrl} size="md" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{name}</p>
            <p className="text-xs text-primary-300">My account</p>
          </div>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/" className="rounded-lg bg-white/10 p-2 hover:bg-white/20" aria-label="Marketplace">
            <ExternalLink className="h-4 w-4" />
          </Link>
          <LogoutButton />
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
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
            {badge ? (
              <span className="ml-auto rounded-full bg-accent-400 px-2 py-0.5 text-xs font-bold text-primary-950">
                {badge > 9 ? "9+" : badge}
              </span>
            ) : null}
          </Link>
        ))}

        {role === "seller" && (
          <Link
            href="/seller"
            className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-accent-300 transition-colors hover:bg-white/8 hover:text-accent-400"
          >
            <Store className="h-5 w-5" /> Seller dashboard
          </Link>
        )}
      </nav>

      <div className="hidden space-y-3 border-t border-white/10 p-4 lg:block">
        <Link
          href="/products"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-primary-200 hover:bg-white/8 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" /> Browse marketplace
        </Link>
        <LogoutButton />
      </div>
    </aside>
  );
}