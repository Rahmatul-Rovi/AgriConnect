import Link from "next/link";
import clsx from "clsx";
import { ClipboardList, User, Phone, MapPin } from "lucide-react";
import { sql } from "@/lib/db";
import { getCurrentSeller } from "@/lib/seller";
import { taka, formatDate } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import OrderActions from "@/components/seller/OrderActions";

export const dynamic = "force-dynamic";

const TABS = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled"];

export default async function SellerOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const seller = await getCurrentSeller();
  if (!seller) return null;

  const sp = await searchParams;
  const status = sp.status && TABS.includes(sp.status) && sp.status !== "all" ? sp.status : null;

  const [counts, items] = await Promise.all([
    sql`SELECT status, COUNT(*)::int AS n FROM order_items WHERE seller_id = ${seller.id} GROUP BY status`,
    sql`
      SELECT oi.id, oi.order_id, oi.product_name, oi.quantity, oi.unit_price, oi.subtotal,
             oi.commission_amount, oi.status, oi.created_at,
             o.shipping_name, o.shipping_phone, o.shipping_address
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE oi.seller_id = ${seller.id}
        AND (${status}::text IS NULL OR oi.status = ${status}::text)
      ORDER BY oi.created_at DESC`,
  ]);

  const countMap: Record<string, number> = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const totalCount = counts.reduce((s, c) => s + c.n, 0);

  return (
    <>
      <PageHeader title="Orders" subtitle="Confirm, ship and deliver the items your customers ordered." />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = (status ?? "all") === t;
          const n = t === "all" ? totalCount : countMap[t] ?? 0;
          return (
            <Link
              key={t}
              href={t === "all" ? "/seller/orders" : `/seller/orders?status=${t}`}
              className={clsx(
                "rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                active
                  ? "border-primary-600 bg-primary-600 text-white"
                  : "border-line bg-white text-ink-muted hover:border-primary-300 hover:text-primary-800"
              )}
            >
              {t} <span className={active ? "text-primary-100" : "text-ink-muted/70"}>({n})</span>
            </Link>
          );
        })}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <ClipboardList className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink">No orders here</p>
          <p className="mt-1 text-sm text-ink-muted">New orders will appear here as customers buy your products.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {items.map((i) => {
            const net = Number(i.subtotal) - Number(i.commission_amount);
            return (
              <li key={i.id} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-ink-muted">
                    Order <span className="font-semibold text-ink">#{i.order_id}</span> · {formatDate(i.created_at)}
                  </p>
                  <StatusBadge status={i.status} />
                </div>

                <div className="mt-4 grid gap-5 md:grid-cols-2">
                  <div>
                    <p className="text-lg font-semibold text-ink">
                      {i.product_name} <span className="text-ink-muted">× {i.quantity}</span>
                    </p>
                    <dl className="mt-3 space-y-1.5 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-ink-muted">Sale amount</dt>
                        <dd className="font-medium text-ink">{taka(i.subtotal)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-ink-muted">Platform commission</dt>
                        <dd className="font-medium text-red-600">− {taka(i.commission_amount)}</dd>
                      </div>
                      <div className="flex justify-between border-t border-line pt-1.5">
                        <dt className="font-semibold text-ink">You earn</dt>
                        <dd className="font-bold text-primary-700">{taka(net)}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="rounded-xl bg-surface-muted p-4 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Deliver to</p>
                    <p className="mt-2 flex items-center gap-2 font-medium text-ink">
                      <User className="h-4 w-4 text-ink-muted" /> {i.shipping_name}
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-ink-muted">
                      <Phone className="h-4 w-4" /> {i.shipping_phone}
                    </p>
                    <p className="mt-1.5 flex items-start gap-2 text-ink-muted">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {i.shipping_address}
                    </p>
                  </div>
                </div>

                {["pending", "confirmed", "shipped"].includes(i.status) && (
                  <div className="mt-5 border-t border-line pt-4">
                    <OrderActions itemId={i.id} status={i.status} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}