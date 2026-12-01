import Link from "next/link";
import { redirect } from "next/navigation";
import { PackageOpen, ChevronRight } from "lucide-react";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { taka, formatDate, deriveOrderStatus } from "@/lib/format";
import StatusBadge from "@/components/shared/StatusBadge";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/orders");

  const orders = await sql`
    SELECT o.id, o.total, o.created_at,
           COUNT(oi.id)::int AS item_count,
           ARRAY_AGG(oi.status) AS statuses
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    WHERE o.customer_id = ${session.userId}
    GROUP BY o.id
    ORDER BY o.created_at DESC`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-ink">My orders</h1>
      <p className="mt-1 text-ink-muted">Track all your purchases in one place.</p>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <PackageOpen className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink">No orders yet</p>
          <Link href="/products" className="mt-3 inline-block text-sm font-semibold text-primary-700 hover:underline">
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/orders/${o.id}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-white p-5 transition-all hover:border-primary-300 hover:shadow-md"
              >
                <div>
                  <p className="font-semibold text-ink">Order #{o.id}</p>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    {formatDate(o.created_at)} · {o.item_count} item{o.item_count > 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <StatusBadge status={deriveOrderStatus(o.statuses)} />
                  <span className="font-bold text-primary-700">{taka(o.total)}</span>
                  <ChevronRight className="h-5 w-5 text-ink-muted" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}