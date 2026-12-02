import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/login");

  const [row] = await sql`SELECT COUNT(*)::int AS n FROM sellers WHERE status = 'pending'`;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <AdminSidebar pending={row.n} name={session.name} />
      <div className="min-w-0">
        <main className="mx-auto max-w-6xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}