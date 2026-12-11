import Link from "next/link";
import { ShoppingBag, Truck, PackageCheck, Wallet, ChevronRight, Store, Clock } from "lucide-react";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { taka, formatDate, deriveOrderStatus } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import StatCard from "@/components/seller/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const session = await getSession();
  if (!session) return null;

  const [[stats], recent, apps] = await Promise.all([
    sql`SELECT COUNT(DISTINCT o.id)::int AS orders,
               COUNT(DISTINCT o.id) FILTER (WHERE oi.status IN ('pending','confirmed','shipped'))::int AS active,
               COUNT(DISTINCT o.id) FILTER (WHERE oi.status = 'delivered')::int AS delivered,
               COALESCE(SUM(oi.subtotal) FILTER (WHERE oi.status = 'delivered'), 0)::float AS spent
        FROM orders o JOIN order_items oi ON oi.order_id = o.id
        WHERE o.customer_id = ${session.userId}`,
    sql`SELECT o.id, o.total, o.created_at, COUNT(oi.id)::int AS item_count, ARRAY_AGG(oi.status) AS statuses
        FROM orders o JOIN order_items oi ON oi.order_id = o.id
        WHERE o.customer_id = ${session.userId}
        GROUP BY o.id ORDER BY o.created_at DESC LIMIT 5`,
    session.role === "customer"
      ? sql`SELECT status FROM seller_applications WHERE user_id = ${session.userId} ORDER BY created_at DESC LIMIT 1`
      : Promise.resolve([]),
  ]);

  const firstName = session.name.split(" ")[0];
  const appStatus = apps[0]?.status as string | undefined;

  return (
    <>
      <PageHeader title={`Welcome back, ${firstName}`} subtitle="Here is a quick look at your account." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={ShoppingBag} label="Total orders" value={stats.orders} />
        <StatCard icon={Truck} label="Active orders" value={stats.active} hint="On the way or being prepared" tone="blue" />
        <StatCard icon={PackageCheck} label="Delivered" value={stats.delivered} />
        <StatCard icon={Wallet} label="Total spent" value={taka(stats.spent)} hint="Delivered items" tone="amber" />
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-semibold text-ink">Recent orders</h2>
          <Link href="/dashboard/orders" className="text-sm font-semibold text-primary-700 hover:underline">
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-ink-muted">You have not ordered anything yet.</p>
            <Link href="/products" className="mt-2 inline-block text-sm font-semibold text-primary-700 hover:underline">
              Start shopping
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/dashboard/orders/${o.id}`}
                  className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-surface-muted"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">Order #{o.id}</p>
                    <p className="text-xs text-ink-muted">
                      {formatDate(o.created_at)} · {o.item_count} item{o.item_count > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={deriveOrderStatus(o.statuses)} />
                    <span className="text-sm font-bold text-primary-700">{taka(o.total)}</span>
                    <ChevronRight className="h-4 w-4 text-ink-muted" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {session.role === "customer" && (
        <section className="mt-8">
          {appStatus === "pending" ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-6">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Clock className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-semibold text-amber-900">Seller application under review</p>
                  <p className="text-sm text-amber-800/80">You will get a notification when the admin decides.</p>
                </div>
              </div>
              <Link href="/become-seller" className="text-sm font-semibold text-amber-900 hover:underline">
                View application
              </Link>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary-200 bg-primary-50 p-6">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-white">
                  <Store className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-semibold text-primary-900">Want to sell on AgriConnect?</p>
                  <p className="text-sm text-primary-800/80">Open your own store and reach more buyers.</p>
                </div>
              </div>
              <Link
                href="/become-seller"
                className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
              >
                Become a seller
              </Link>
            </div>
          )}
        </section>
      )}
    </>
  );
}