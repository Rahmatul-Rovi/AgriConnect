import { Wallet, Percent, Landmark, CheckCircle2 } from "lucide-react";
import { sql } from "@/lib/db";
import { taka } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import StatCard from "@/components/seller/StatCard";
import SettleButton from "@/components/admin/SettleButton";

export const dynamic = "force-dynamic";

export default async function AdminFinancePage() {
  const rows = await sql`
    SELECT s.id, s.store_name, u.email,
           COALESCE(SUM(t.gross_amount), 0)::float AS sales,
           COALESCE(SUM(t.commission_amount), 0)::float AS commission,
           COALESCE(SUM(t.commission_amount) FILTER (WHERE t.payout_status = 'pending'), 0)::float AS due,
           COALESCE(SUM(t.commission_amount) FILTER (WHERE t.payout_status = 'paid'), 0)::float AS paid
    FROM sellers s
    JOIN users u ON u.id = s.user_id
    LEFT JOIN transactions t ON t.seller_id = s.id
    GROUP BY s.id, u.email
    ORDER BY due DESC, sales DESC`;

  const totals = rows.reduce(
    (a, r) => ({ sales: a.sales + r.sales, commission: a.commission + r.commission, due: a.due + r.due, paid: a.paid + r.paid }),
    { sales: 0, commission: 0, due: 0, paid: 0 }
  );

  return (
    <>
      <PageHeader
        title="Settlements"
        subtitle="Customers pay sellers in cash on delivery, so sellers owe the commission to AgriConnect. Mark it as received here."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Wallet} label="Total sales" value={taka(totals.sales)} />
        <StatCard icon={Percent} label="Commission earned" value={taka(totals.commission)} tone="amber" />
        <StatCard icon={Landmark} label="Still due" value={taka(totals.due)} tone={totals.due > 0 ? "red" : "green"} />
        <StatCard icon={CheckCircle2} label="Received" value={taka(totals.paid)} />
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line bg-surface-muted text-xs uppercase tracking-wider text-ink-muted">
            <tr>
              <th className="px-5 py-3 font-semibold">Seller</th>
              <th className="px-5 py-3 font-semibold">Sales</th>
              <th className="px-5 py-3 font-semibold">Commission</th>
              <th className="px-5 py-3 font-semibold">Received</th>
              <th className="px-5 py-3 font-semibold">Due</th>
              <th className="px-5 py-3 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-5 py-3">
                  <p className="font-semibold text-ink">{r.store_name}</p>
                  <p className="text-xs text-ink-muted">{r.email}</p>
                </td>
                <td className="px-5 py-3 text-ink">{taka(r.sales)}</td>
                <td className="px-5 py-3 text-ink">{taka(r.commission)}</td>
                <td className="px-5 py-3 text-primary-700">{taka(r.paid)}</td>
                <td className="px-5 py-3 font-bold text-red-600">{r.due > 0 ? taka(r.due) : "-"}</td>
                <td className="px-5 py-3 text-right">
                  {r.due > 0 ? (
                    <SettleButton sellerId={r.id} storeName={r.store_name} amount={taka(r.due)} />
                  ) : (
                    <span className="text-xs text-ink-muted">All clear</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}