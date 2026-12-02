import { Percent } from "lucide-react";
import { sql } from "@/lib/db";
import { taka } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import CommissionForm from "@/components/admin/CommissionForm";
import DeleteButton from "@/components/seller/DeleteButton";

export const dynamic = "force-dynamic";

const describe = (type: string, value: number) => (type === "percentage" ? `${value}%` : `${taka(value)} per item`);

export default async function AdminCommissionPage() {
  const [globalRows, sellerRules, sellers] = await Promise.all([
    sql`SELECT id, type, value::float AS value FROM commission_settings
        WHERE is_active AND seller_id IS NULL LIMIT 1`,
    sql`SELECT cs.id, cs.type, cs.value::float AS value, s.store_name
        FROM commission_settings cs JOIN sellers s ON s.id = cs.seller_id
        WHERE cs.is_active ORDER BY s.store_name`,
    sql`SELECT id, store_name FROM sellers WHERE status = 'approved' ORDER BY store_name`,
  ]);
  const globalRule = globalRows[0];

  return (
    <>
      <PageHeader
        title="Commission"
        subtitle="Set how much AgriConnect earns from every sale. New rules apply to new orders only."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="h-fit rounded-2xl border border-line bg-white p-6">
          <h2 className="font-semibold text-ink">Set commission rule</h2>
          <p className="mb-5 text-sm text-ink-muted">
            Choose &quot;All sellers&quot; for the default, or pick one seller for a special rate. A seller&apos;s own rule
            beats the default.
          </p>
          <CommissionForm sellers={sellers as { id: number; store_name: string }[]} />
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Default rule (all sellers)</p>
            {globalRule ? (
              <p className="mt-2 flex items-center gap-3 text-3xl font-bold text-primary-700">
                <Percent className="h-7 w-7" /> {describe(globalRule.type, globalRule.value)}
              </p>
            ) : (
              <p className="mt-2 text-ink-muted">No default rule. Sellers keep 100% unless a seller rule exists.</p>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-white">
            <div className="border-b border-line px-5 py-4">
              <h2 className="font-semibold text-ink">Seller-specific rules</h2>
            </div>
            {sellerRules.length === 0 ? (
              <p className="p-8 text-center text-sm text-ink-muted">No special rates. Everyone follows the default.</p>
            ) : (
              <ul className="divide-y divide-line">
                {sellerRules.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <p className="text-sm font-medium text-ink">{r.store_name}</p>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-primary-50 px-3 py-1 text-sm font-bold text-primary-700">
                        {describe(r.type, r.value)}
                      </span>
                      <DeleteButton
                        endpoint={`/api/admin/commission/${r.id}`}
                        confirmText={`Remove special rate for "${r.store_name}"? They will follow the default rule.`}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}