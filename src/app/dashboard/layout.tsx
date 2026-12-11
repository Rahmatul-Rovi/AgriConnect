import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";
import CustomerSidebar from "@/components/dashboard/CustomerSidebar";
import NotificationBell from "@/components/notifications/NotificationBell";
import CartLink from "@/components/shared/CartLink";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");
  if (session.role === "admin") redirect("/admin");

  const [row] = await sql`
    SELECT COUNT(*)::int AS n FROM notifications WHERE user_id = ${session.userId} AND is_read = false`;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <CustomerSidebar
        name={session.name}
        avatarUrl={session.avatarUrl ?? null}
        role={session.role}
        unread={row.n}
      />
      <div className="min-w-0">
        <div className="sticky top-0 z-30 flex items-center justify-end gap-2 border-b border-line bg-white/85 px-4 py-2.5 backdrop-blur sm:px-8">
          <NotificationBell />
          <CartLink />
        </div>
        <main className="mx-auto max-w-5xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}