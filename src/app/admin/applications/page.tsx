import Link from "next/link";
import clsx from "clsx";
import { FileCheck2, Mail, Phone, MapPin, Tag } from "lucide-react";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { businessTypeLabel } from "@/lib/seller-types";
import PageHeader from "@/components/seller/PageHeader";
import SellerStatusBadge from "@/components/admin/SellerStatusBadge";
import ApplicationActions from "@/components/admin/ApplicationActions";

export const dynamic = "force-dynamic";

const TABS = ["pending", "approved", "rejected", "all"];

export default async function AdminApplicationsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const sp = await searchParams;
  const tab = sp.status && TABS.includes(sp.status) ? sp.status : "pending";
  const status = tab === "all" ? null : tab;

  const [counts, apps] = await Promise.all([
    sql`SELECT status, COUNT(*)::int AS n FROM seller_applications GROUP BY status`,
    sql`
      SELECT a.id, a.store_name, a.business_type, a.phone, a.address, a.description, a.status,
             a.reject_reason, a.created_at, u.name, u.email
      FROM seller_applications a JOIN users u ON u.id = a.user_id
      WHERE (${status}::text IS NULL OR a.status = ${status}::text)
      ORDER BY CASE a.status WHEN 'pending' THEN 0 ELSE 1 END, a.created_at DESC`,
  ]);

  const countMap: Record<string, number> = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const total = counts.reduce((s, c) => s + c.n, 0);

  return (
    <>
      <PageHeader title="Seller applications" subtitle="Users who want to become sellers. Approve to give them a store." />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = tab === t;
          const n = t === "all" ? total : countMap[t] ?? 0;
          return (
            <Link
              key={t}
              href={`/admin/applications?status=${t}`}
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

      {apps.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <FileCheck2 className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink">No applications here</p>
          <p className="mt-1 text-sm text-ink-muted">New seller applications will appear here.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {apps.map((a) => (
            <li key={a.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-ink">{a.store_name}</p>
                  <p className="text-sm text-ink-muted">
                    {a.name} · Applied {formatDate(a.created_at)}
                  </p>
                </div>
                <SellerStatusBadge status={a.status} />
              </div>

              <div className="mt-4 grid gap-2 text-sm text-ink-muted sm:grid-cols-2">
                <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> {a.email}</p>
                <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> {a.phone}</p>
                <p className="flex items-center gap-2"><Tag className="h-4 w-4" /> {businessTypeLabel(a.business_type)}</p>
                <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> {a.address}</p>
              </div>

              {a.description && (
                <p className="mt-4 rounded-xl bg-surface-muted p-3 text-sm text-ink-muted">{a.description}</p>
              )}

              {a.status === "rejected" && a.reject_reason && (
                <p className="mt-4 text-sm text-red-700">
                  <span className="font-semibold">Reason:</span> {a.reject_reason}
                </p>
              )}

              {a.status === "pending" && (
                <div className="mt-5 border-t border-line pt-4">
                  <ApplicationActions id={a.id} storeName={a.store_name} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}