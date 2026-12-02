
import Link from "next/link";
import {
  Store,
  Clock,
  Users,
  ClipboardList,
  Wallet,
  Percent,
  Landmark,
  Package,
} from "lucide-react";
import { sql } from "@/lib/db";
import { taka, formatDate, deriveOrderStatus } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import StatCard from "@/components/seller/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import RevenueChart from "@/components/admin/RevenueChart";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [[c], [m], pending, recent, monthly, top] = await Promise.all([
    sql`SELECT
          (SELECT COUNT(*) FROM sellers WHERE status = 'approved')::int AS sellers,
          (SELECT COUNT(*) FROM seller_applications WHERE status = 'pending')::int AS pending_sellers,
          (SELECT COUNT(*) FROM users WHERE role = 'customer')::int AS customers,
          (SELECT COUNT(*) FROM products WHERE is_active)::int AS products,
          (SELECT COUNT(*) FROM orders)::int AS orders`,

    sql`SELECT
          COALESCE(SUM(gross_amount), 0)::float AS sales,
          COALESCE(SUM(commission_amount), 0)::float AS commission,
          COALESCE(SUM(commission_amount) FILTER (WHERE payout_status = 'pending'), 0)::float AS due
        FROM transactions`,

    sql`SELECT a.id, a.store_name, a.address, a.created_at, u.name, u.email
        FROM seller_applications a
        JOIN users u ON u.id = a.user_id
        WHERE a.status = 'pending'
        ORDER BY a.created_at
        LIMIT 5`,

    sql`SELECT o.id, o.total, o.created_at, u.name AS customer,
          ARRAY_AGG(oi.status) AS statuses
        FROM orders o
        JOIN users u ON u.id = o.customer_id
        JOIN order_items oi ON oi.order_id = o.id
        GROUP BY o.id, u.name
        ORDER BY o.created_at DESC
        LIMIT 6`,

    sql`WITH months AS (
          SELECT generate_series(
            date_trunc('month', now()) - interval '5 months',
            date_trunc('month', now()),
            interval '1 month'
          ) AS m
        )
        SELECT
          to_char(m, 'Mon YY') AS label,
          COALESCE((
            SELECT SUM(gross_amount)
            FROM transactions t
            WHERE date_trunc('month', t.created_at) = m
          ), 0)::float AS sales,
          COALESCE((
            SELECT SUM(commission_amount)
            FROM transactions t
            WHERE date_trunc('month', t.created_at) = m
          ), 0)::float AS commission
        FROM months
        ORDER BY m`,

    sql`SELECT
          s.store_name,
          SUM(t.gross_amount)::float AS sales,
          SUM(t.commission_amount)::float AS commission
        FROM transactions t
        JOIN sellers s ON s.id = t.seller_id
        GROUP BY s.id
        ORDER BY sales DESC
        LIMIT 5`,
  ]);

  return (
    <>
      <PageHeader
        title="Admin overview"
        subtitle="Everything happening across the marketplace."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Store}
          label="Approved sellers"
          value={c.sellers}
        />

        <StatCard
          icon={Clock}
          label="Pending approval"
          value={c.pending_sellers}
          hint="Sellers waiting for you"
          tone={c.pending_sellers > 0 ? "amber" : "green"}
        />

        <StatCard
          icon={Users}
          label="Customers"
          value={c.customers}
          tone="blue"
        />

        <StatCard
          icon={ClipboardList}
          label="Total orders"
          value={c.orders}
          tone="blue"
        />

        <StatCard
          icon={Wallet}
          label="Marketplace sales"
          value={taka(m.sales)}
          hint="Delivered orders"
        />

        <StatCard
          icon={Percent}
          label="Commission earned"
          value={taka(m.commission)}
          tone="amber"
        />

        <StatCard
          icon={Landmark}
          label="Commission due"
          value={taka(m.due)}
          hint="Sellers still owe this"
          tone={m.due > 0 ? "red" : "green"}
        />

        <StatCard
          icon={Package}
          label="Live products"
          value={c.products}
        />
      </div>

      {/* Sellers waiting for approval */}
      {pending.length > 0 && (
        <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50/60">
          <div className="flex items-center justify-between border-b border-amber-200 px-5 py-4">
            <h2 className="font-semibold text-amber-900">
              Sellers waiting for approval
            </h2>

            <Link
              href="/admin/applications"
              className="text-sm font-semibold text-amber-900 hover:underline"
            >
              View all
            </Link>
          </div>

          <ul className="divide-y divide-amber-200">
            {pending.map((s) => (
              <li
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <p className="font-semibold text-ink">
                    {s.store_name}
                  </p>

                  <p className="text-sm text-ink-muted">
                    {s.name} · {s.email}
                    {s.address ? ` · ${s.address}` : ""}
                  </p>
                </div>

                <Link
                  href="/admin/applications"
                  className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
                >
                  Review
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Revenue chart */}
      <section className="mt-8 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-semibold text-ink">
          Last 6 months
        </h2>

        <p className="mb-4 text-sm text-ink-muted">
          Marketplace sales and commission income
        </p>

        <RevenueChart
          data={monthly as {
            label: string;
            sales: number;
            commission: number;
          }[]}
        />
      </section>

      {/* Recent orders and top sellers */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-semibold text-ink">
              Recent orders
            </h2>

            <Link
              href="/admin/orders"
              className="text-sm font-semibold text-primary-700 hover:underline"
            >
              View all
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink-muted">
              No orders yet.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((o) => (
                <li
                  key={o.id}
                  className="flex items-center justify-between gap-3 px-5 py-4"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">
                      #{o.id} · {o.customer}
                    </p>

                    <p className="text-xs text-ink-muted">
                      {formatDate(o.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusBadge
                      status={deriveOrderStatus(o.statuses)}
                    />

                    <span className="text-sm font-bold text-ink">
                      {taka(o.total)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-semibold text-ink">
              Top sellers
            </h2>
          </div>

          {top.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink-muted">
              Sales data appears after the first delivery.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {top.map((s, i) => (
                <li
                  key={s.store_name}
                  className="flex items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary-700">
                      {i + 1}
                    </span>

                    <p className="text-sm font-medium text-ink">
                      {s.store_name}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-bold text-ink">
                      {taka(s.sales)}
                    </p>

                    <p className="text-xs text-ink-muted">
                      Commission {taka(s.commission)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
