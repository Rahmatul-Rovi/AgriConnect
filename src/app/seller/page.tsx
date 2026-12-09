import Link from "next/link";
import { Package, ClipboardList, TrendingUp, AlertTriangle, Plus, Rocket } from "lucide-react";
import { sql } from "@/lib/db";
import { getCurrentSeller } from "@/lib/seller";
import { taka, formatDate } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import StatCard from "@/components/seller/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";

export const dynamic = "force-dynamic";

export default async function SellerOverviewPage() {
  const seller = await getCurrentSeller();
  if (!seller) return null;

  const [[counts], [money], recent, lowStock] = await Promise.all([
    sql`SELECT
          (SELECT COUNT(*) FROM products WHERE seller_id = ${seller.id})::int AS products,
          (SELECT COUNT(*) FROM products WHERE seller_id = ${seller.id} AND is_active AND stock <= 10)::int AS low_stock,
          (SELECT COUNT(DISTINCT order_id) FROM order_items WHERE seller_id = ${seller.id} AND status = 'pending')::int AS new_orders`,
    sql`SELECT COALESCE(SUM(gross_amount) FILTER (WHERE created_at >= date_trunc('month', now())), 0)::float AS month_sales
        FROM transactions WHERE seller_id = ${seller.id}`,
    sql`SELECT id, order_id, product_name, quantity, subtotal, status, created_at
        FROM order_items WHERE seller_id = ${seller.id} ORDER BY created_at DESC LIMIT 5`,
    sql`SELECT id, name, stock, unit FROM products
        WHERE seller_id = ${seller.id} AND is_active AND stock <= 10 ORDER BY stock ASC LIMIT 5`,
  ]);

  const approved = seller.status === "approved";

  return (
    <>
      <PageHeader
        title={`Welcome, ${seller.store_name}`}
        subtitle="Here is how your store is doing."
        action={
          approved && (
            <Link
              href="/seller/products/new"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
            >
              <Plus className="h-4 w-4" /> Add product
            </Link>
          )
        }
      />

      {approved && counts.products === 0 && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary-200 bg-primary-50 p-6">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-white">
              <Rocket className="h-6 w-6" />
            </span>
            <div>
              <p className="font-semibold text-primary-900">Your store is approved. Add your first product!</p>
              <p className="text-sm text-primary-800/80">Customers will see it in the marketplace right away.</p>
            </div>
          </div>
          <Link
            href="/seller/products/new"
            className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Add product
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Package} label="Total products" value={counts.products} />
        <StatCard
          icon={ClipboardList}
          label="New orders"
          value={counts.new_orders}
          hint="Waiting for your confirmation"
          tone="blue"
        />
        <StatCard
          icon={TrendingUp}
          label="Sales this month"
          value={taka(money.month_sales)}
          hint="From delivered orders"
        />
        <StatCard
          icon={AlertTriangle}
          label="Low stock"
          value={counts.low_stock}
          hint="10 or fewer left"
          tone={counts.low_stock > 0 ? "amber" : "green"}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-semibold text-ink">Recent orders</h2>
            <Link href="/seller/orders" className="text-sm font-semibold text-primary-700 hover:underline">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink-muted">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {o.product_name} × {o.quantity}
                    </p>
                    <p className="text-xs text-ink-muted">
                      Order #{o.order_id} · {formatDate(o.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={o.status} />
                    <span className="text-sm font-bold text-ink">{taka(o.subtotal)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-semibold text-ink">Low stock alert</h2>
          </div>
          {lowStock.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink-muted">All products are well stocked.</p>
          ) : (
            <ul className="divide-y divide-line">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-4">
                  <Link href={`/seller/products/${p.id}/edit`} className="truncate text-sm font-medium text-ink hover:text-primary-700">
                    {p.name}
                  </Link>
                  <span className={`text-sm font-semibold ${p.stock === 0 ? "text-red-600" : "text-amber-600"}`}>
                    {p.stock === 0 ? "Out of stock" : `${p.stock} ${p.unit} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}