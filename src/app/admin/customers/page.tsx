import { Users } from "lucide-react";
import { sql } from "@/lib/db";
import { taka, formatDate } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await sql`
    SELECT u.id, u.name, u.email, u.phone, u.created_at,
           COUNT(DISTINCT o.id)::int AS orders,
           COALESCE(SUM(o.total), 0)::float AS ordered
    FROM users u LEFT JOIN orders o ON o.customer_id = u.id
    WHERE u.role = 'customer'
    GROUP BY u.id
    ORDER BY u.created_at DESC`;

  return (
    <>
      <PageHeader title="Customers" subtitle={`${customers.length} registered customer${customers.length === 1 ? "" : "s"}`} />

      {customers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <Users className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink">No customers yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-surface-muted text-xs uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Phone</th>
                <th className="px-5 py-3 font-semibold">Joined</th>
                <th className="px-5 py-3 font-semibold">Orders</th>
                <th className="px-5 py-3 text-right font-semibold">Total ordered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-ink">{c.name}</p>
                    <p className="text-xs text-ink-muted">{c.email}</p>
                  </td>
                  <td className="px-5 py-3 text-ink-muted">{c.phone ?? "-"}</td>
                  <td className="px-5 py-3 text-ink-muted">{formatDate(c.created_at)}</td>
                  <td className="px-5 py-3 font-medium text-ink">{c.orders}</td>
                  <td className="px-5 py-3 text-right font-bold text-ink">{taka(c.ordered)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}