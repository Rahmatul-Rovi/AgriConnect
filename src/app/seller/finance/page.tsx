import { Wallet, Percent, ReceiptText, PiggyBank, Hourglass, Landmark } from "lucide-react";
import { sql } from "@/lib/db";
import { getCurrentSeller } from "@/lib/seller";
import { taka, formatDate } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import StatCard from "@/components/seller/StatCard";
import ExpenseForm from "@/components/seller/ExpenseForm";
import DeleteButton from "@/components/seller/DeleteButton";
import FinanceChart from "@/components/seller/FinanceChart";

export const dynamic = "force-dynamic";

export default async function SellerFinancePage() {
  const seller = await getCurrentSeller();
  if (!seller) return null;

  const [[sum], [exp], [pend], monthly, expenses, transactions] = await Promise.all([
    sql`SELECT COALESCE(SUM(gross_amount), 0)::float AS sales,
               COALESCE(SUM(commission_amount), 0)::float AS commission,
               COALESCE(SUM(commission_amount) FILTER (WHERE payout_status = 'pending'), 0)::float AS commission_due
        FROM transactions WHERE seller_id = ${seller.id}`,
    sql`SELECT COALESCE(SUM(amount) FILTER (WHERE type = 'procurement'), 0)::float AS procurement,
               COALESCE(SUM(amount) FILTER (WHERE type = 'other'), 0)::float AS other
        FROM expenses WHERE seller_id = ${seller.id}`,
    sql`SELECT COALESCE(SUM(subtotal), 0)::float AS pending_value
        FROM order_items WHERE seller_id = ${seller.id} AND status IN ('pending', 'confirmed', 'shipped')`,
    sql`WITH months AS (
          SELECT generate_series(date_trunc('month', now()) - interval '5 months', date_trunc('month', now()), interval '1 month') AS m
        )
        SELECT to_char(m, 'Mon YY') AS label,
          COALESCE((SELECT SUM(gross_amount) FROM transactions t
                    WHERE t.seller_id = ${seller.id} AND date_trunc('month', t.created_at) = m), 0)::float AS sales,
          COALESCE((SELECT SUM(amount) FROM expenses e
                    WHERE e.seller_id = ${seller.id} AND date_trunc('month', e.expense_date::timestamptz) = m), 0)::float AS expenses
        FROM months ORDER BY m`,
    sql`SELECT id, type, title, amount, expense_date, note
        FROM expenses WHERE seller_id = ${seller.id} ORDER BY expense_date DESC, id DESC LIMIT 30`,
    sql`SELECT t.id, t.gross_amount, t.commission_amount, t.net_amount, t.payout_status, t.created_at,
               oi.product_name, oi.order_id
        FROM transactions t JOIN order_items oi ON oi.id = t.order_item_id
        WHERE t.seller_id = ${seller.id} ORDER BY t.created_at DESC LIMIT 10`,
  ]);

  const totalExpenses = exp.procurement + exp.other;
  const netProfit = sum.sales - sum.commission - totalExpenses;

  return (
    <>
      <PageHeader
        title="Finance"
        subtitle="Sales, commission, expenses and profit. Sales are counted when an order is delivered."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Wallet} label="Total sales" value={taka(sum.sales)} hint="Delivered orders" />
        <StatCard icon={Percent} label="Platform commission" value={taka(sum.commission)} tone="amber" />
        <StatCard
          icon={ReceiptText}
          label="Total expenses"
          value={taka(totalExpenses)}
          hint={`Procurement ${taka(exp.procurement)} · Other ${taka(exp.other)}`}
          tone="red"
        />
        <StatCard
          icon={PiggyBank}
          label="Net profit"
          value={taka(netProfit)}
          hint="Sales − commission − expenses"
          tone={netProfit >= 0 ? "green" : "red"}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <StatCard
          icon={Landmark}
          label="Commission due to AgriConnect"
          value={taka(sum.commission_due)}
          hint="You collect cash on delivery, so this amount is payable to the platform"
          tone="amber"
        />
        <StatCard
          icon={Hourglass}
          label="Pending orders value"
          value={taka(pend.pending_value)}
          hint="Orders not yet delivered"
          tone="blue"
        />
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-semibold text-ink">Last 6 months</h2>
        <p className="mb-4 text-sm text-ink-muted">Sales vs expenses</p>
        <FinanceChart data={monthly as { label: string; sales: number; expenses: number }[]} />
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section className="h-fit rounded-2xl border border-line bg-white p-6">
          <h2 className="font-semibold text-ink">Add expense</h2>
          <p className="mb-5 text-sm text-ink-muted">Record what you spent to buy or run your business.</p>
          <ExpenseForm />
        </section>

        <section className="rounded-2xl border border-line bg-white">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-semibold text-ink">Expense history</h2>
          </div>
          {expenses.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink-muted">No expenses recorded yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {expenses.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{e.title}</p>
                    <p className="text-xs text-ink-muted">
                      <span
                        className={`mr-2 rounded-full px-2 py-0.5 font-semibold ${
                          e.type === "procurement" ? "bg-blue-50 text-blue-700" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {e.type === "procurement" ? "Procurement" : "Other"}
                      </span>
                      {formatDate(e.expense_date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-bold text-ink">{taka(e.amount)}</span>
                    <DeleteButton endpoint={`/api/seller/expenses/${e.id}`} confirmText={`Delete expense "${e.title}"?`} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-8 overflow-x-auto rounded-2xl border border-line bg-white">
        <div className="border-b border-line px-5 py-4">
          <h2 className="font-semibold text-ink">Recent earnings</h2>
        </div>
        {transactions.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-muted">
            Earnings appear here after you mark an order as delivered.
          </p>
        ) : (
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-surface-muted text-xs uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Sale</th>
                <th className="px-5 py-3 font-semibold">Commission</th>
                <th className="px-5 py-3 font-semibold">You earn</th>
                <th className="px-5 py-3 font-semibold">Commission status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3">
                    <p className="font-medium text-ink">{t.product_name}</p>
                    <p className="text-xs text-ink-muted">
                      #{t.order_id} · {formatDate(t.created_at)}
                    </p>
                  </td>
                  <td className="px-5 py-3">{taka(t.gross_amount)}</td>
                  <td className="px-5 py-3 text-red-600">− {taka(t.commission_amount)}</td>
                  <td className="px-5 py-3 font-bold text-primary-700">{taka(t.net_amount)}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        t.payout_status === "paid" ? "bg-primary-50 text-primary-700" : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {t.payout_status === "paid" ? "Settled" : "Due"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}