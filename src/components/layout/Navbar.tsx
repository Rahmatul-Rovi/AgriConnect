import Link from "next/link";
import { Sprout, Search, LayoutDashboard, Store, Clock } from "lucide-react";
import { getSession } from "../../lib/auth";
import { sql } from "../../lib/db";
import CartLink from "../shared/CartLink";
import LogoutButton from "../shared/LogoutButton";
import NotificationBell from "../notifications/NotificationBell";

export default async function Navbar() {
  const session = await getSession();

  let applicationStatus: string | null = null;
  if (session?.role === "customer") {
    const rows = await sql`
      SELECT status FROM seller_applications
      WHERE user_id = ${session.userId} ORDER BY created_at DESC LIMIT 1`;
    applicationStatus = rows[0]?.status ?? null;
  }

  const links = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Products" },
    ...(session && session.role !== "admin" ? [{ href: "/orders", label: "My Orders" }] : []),
  ];

  const dashboard =
    session?.role === "admin"
      ? { href: "/admin", label: "Admin Panel", icon: LayoutDashboard }
      : session?.role === "seller"
      ? { href: "/seller", label: "My Store", icon: Store }
      : null;

  const canApply = !session || session.role === "customer";
  const pending = applicationStatus === "pending";
  const sellerCta = canApply
    ? pending
      ? {
          label: "Application pending",
          icon: Clock,
          style: "bg-amber-50 text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100",
        }
      : {
          label: "Become a Seller",
          icon: Store,
          style: "bg-accent-400/15 text-accent-600 ring-1 ring-accent-400/40 hover:bg-accent-400/25",
        }
    : null;

  const firstName = session?.name?.split(" ")[0];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-primary-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
            <Sprout className="h-5 w-5" />
          </span>
          <span className="hidden sm:inline">AgriConnect</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-primary-50 hover:text-primary-800"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <form action="/products" className="relative mx-auto hidden max-w-sm flex-1 xl:block">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            name="q"
            placeholder="Search rice, vegetables, fish..."
            className="w-full rounded-xl border border-line bg-surface-muted py-2.5 pl-10 pr-4 text-sm focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-100"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          {sellerCta && (
            <Link
              href="/become-seller"
              className={`hidden items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors md:flex ${sellerCta.style}`}
            >
              <sellerCta.icon className="h-4 w-4" />
              {sellerCta.label}
            </Link>
          )}

          {session && <NotificationBell />}
          <CartLink />

          {session ? (
            <>
              {firstName && (
                <span className="hidden text-sm text-ink-muted 2xl:block">
                  Hi, <span className="font-semibold text-ink">{firstName}</span>
                </span>
              )}

              {dashboard && (
                <Link
                  href={dashboard.href}
                  className="flex items-center gap-2 rounded-xl bg-primary-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700 sm:px-4"
                >
                  <dashboard.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{dashboard.label}</span>
                </Link>
              )}

              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-primary-50 sm:px-4">
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-primary-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 sm:px-4"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile nav row */}
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-line px-3 py-1.5 md:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted hover:bg-primary-50 hover:text-primary-800"
          >
            {l.label}
          </Link>
        ))}
        {sellerCta && (
          <Link
            href="/become-seller"
            className={`ml-auto flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold ${sellerCta.style}`}
          >
            <sellerCta.icon className="h-4 w-4" />
            {sellerCta.label}
          </Link>
        )}
      </nav>
    </header>
  );
}