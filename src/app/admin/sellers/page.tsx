import Link from "next/link";
import clsx from "clsx";
import { Store, Mail, Phone, MapPin } from "lucide-react";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import PageHeader from "@/components/seller/PageHeader";
import SellerStatusBadge from "@/components/admin/SellerStatusBadge";
import SellerActions from "@/components/admin/SellerActions";

export const dynamic = "force-dynamic";

const TABS = ["all", "pending", "approved", "suspended"];

export default async function AdminSellersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const sp = await searchParams;
  const status = sp.status && TABS.includes(sp.status) && sp.status !== "all" ? sp.status : null;

  const [counts, sellers] = await Promise.all([
    sql`SELECT status, COUNT(*)::int AS n FROM sellers GROUP BY status`,
    sql`
      SELECT s.id, s.store_name, s.address, s.status, s.created_at, u.name, u.email, u.phone,
             (SELECT COUNT(*) FROM products p WHERE p.seller_id = s.id)::int AS products,
             (SELECT COUNT(*) FROM order_items oi WHERE oi.seller_id = s.id)::int AS orders
      FROM sellers s JOIN users u ON u.id = s.user_id
      WHERE (${status}::text IS NULL OR s.status = ${status}::text)
      ORDER BY CASE s.status WHEN 'pending' THEN 0 ELSE 1 END, s.created_at DESC`,
  ]);

  const countMap: Record<string, number> = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const total = counts.reduce((s, c) => s + c.n, 0);

  return (
    <>
      <PageHeader title="Sellers" subtitle="Approve new sellers, or suspend sellers who break the rules." />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = (status ?? "all") === t;
          const n = t === "all" ? total : countMap[t] ?? 0;
          return (
            <Link
              key={t}
              href={t === "all" ? "/admin/sellers" : `/admin/sellers?status=${t}`}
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

      {sellers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <Store className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink">No sellers here</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {sellers.map((s) => (
            <li key={s.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-ink">{s.store_name}</p>
                  <p className="text-sm text-ink-muted">Owner: {s.name} · Joined {formatDate(s.created_at)}</p>
                </div>
                <SellerStatusBadge status={s.status} />
              </div>

              <div className="mt-4 grid gap-2 text-sm text-ink-muted sm:grid-cols-2">
                <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> {s.email}</p>
                <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> {s.phone ?? "No phone"}</p>
                <p className="flex items-center gap-2 sm:col-span-2"><MapPin className="h-4 w-4" /> {s.address ?? "No address"}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <p className="text-sm text-ink-muted">
                  <span className="font-semibold text-ink">{s.products}</span> products ·{" "}
                  <span className="font-semibold text-ink">{s.orders}</span> order items
                </p>
                <SellerActions sellerId={s.id} status={s.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}