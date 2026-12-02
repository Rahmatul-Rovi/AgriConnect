import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";
import NotificationBell from "@/components/notifications/NotificationBell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/login");

  const [row] = await sql`SELECT COUNT(*)::int AS n FROM seller_applications WHERE status = 'pending'`;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <AdminSidebar pending={row.n} name={session.name} />
      <div className="min-w-0">
        <div className="sticky top-0 z-30 flex justify-end border-b border-line bg-white/85 px-4 py-2.5 backdrop-blur sm:px-8">
          <NotificationBell />
        </div>
        <main className="mx-auto max-w-6xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}