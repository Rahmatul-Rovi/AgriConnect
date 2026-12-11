import Link from "next/link";
import clsx from "clsx";
import { Bell } from "lucide-react";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";
import PageHeader from "@/components/seller/PageHeader";
import MarkAllReadButton from "@/components/dashboard/MarkAllReadButton";

export const dynamic = "force-dynamic";

export default async function DashboardNotificationsPage() {
  const session = await getSession();
  if (!session) return null;

  const items = await sql`
    SELECT id, title, message, link, is_read, created_at
    FROM notifications WHERE user_id = ${session.userId}
    ORDER BY created_at DESC LIMIT 50`;

  const unread = items.filter((n) => !n.is_read).length;

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={unread > 0 ? `${unread} unread` : "You are all caught up"}
        action={unread > 0 ? <MarkAllReadButton /> : undefined}
      />

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <Bell className="h-8 w-8" />
          </span>
          <p className="mt-4 text-lg font-semibold text-ink">No notifications yet</p>
        </div>
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-line bg-white">
          {items.map((n) => (
            <li key={n.id} className="border-b border-line last:border-b-0">
              <Link
                href={n.link ?? "/dashboard/notifications"}
                className={clsx(
                  "flex items-start gap-3 px-5 py-4 transition-colors hover:bg-surface-muted",
                  !n.is_read && "bg-primary-50/50"
                )}
              >
                <span
                  className={clsx("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", n.is_read ? "bg-line" : "bg-primary-600")}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">{n.title}</span>
                  {n.message && <span className="mt-0.5 block text-sm text-ink-muted">{n.message}</span>}
                  <span className="mt-1 block text-xs text-ink-muted/70">
                    {new Date(n.created_at).toLocaleString("en-GB", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}