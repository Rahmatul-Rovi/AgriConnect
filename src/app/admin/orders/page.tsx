import { ClipboardList } from "lucide-react";
import { sql } from "@/lib/db";
import { taka, formatDate, deriveOrderStatus } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await sql`
    SELECT o.id, o.total, o.created_at, o.shipping_name, u.email,
           COUNT(oi.id)::int AS items,
           ARRAY_AGG(oi.status) AS statuses,
           STRING_AGG(DISTINCT s.store_name, ', ') AS stores
    FROM orders o
    JOIN users u ON u.id = o.customer_id
    JOIN order_items oi ON oi.order_id = o.id
    JOIN sellers s ON s.id = oi.seller_id
    GROUP BY o.id, u.email
    ORDER BY o.created_at DESC
    LIMIT 100`;

  return (
    <>
      <PageHeader title="Orders" subtitle="Latest 100 orders across all sellers." />

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <ClipboardList className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink">No orders yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-surface-muted text-xs uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Sellers</th>
                <th className="px-5 py-3 font-semibold">Items</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-ink">#{o.id}</p>
                    <p className="text-xs text-ink-muted">{formatDate(o.created_at)}</p>
                  </td>
                  <td className="px-5 py-3">
                    <p className="text-ink">{o.shipping_name}</p>
                    <p className="text-xs text-ink-muted">{o.email}</p>
                  </td>
                  <td className="px-5 py-3 text-ink-muted">{o.stores}</td>
                  <td className="px-5 py-3 text-ink">{o.items}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={deriveOrderStatus(o.statuses)} />
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-ink">{taka(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}