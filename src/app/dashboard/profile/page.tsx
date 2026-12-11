import { Info } from "lucide-react";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";
import PageHeader from "@/components/seller/PageHeader";
import ProfileForm from "@/components/dashboard/ProfileForm";
import PasswordForm from "@/components/dashboard/PasswordForm";

export const dynamic = "force-dynamic";

export default async function DashboardProfilePage() {
  const session = await getSession();
  if (!session) return null;

  const [user] = await sql`
    SELECT name, email, phone, address, avatar_url, (password_hash IS NOT NULL) AS has_password
    FROM users WHERE id = ${session.userId}`;

  return (
    <>
      <PageHeader title="Profile" subtitle="Your personal information and account security." />

      <div className="space-y-6">
        <ProfileForm
          user={{
            name: user.name,
            email: user.email,
            phone: user.phone ?? "",
            address: user.address ?? "",
            avatarUrl: user.avatar_url,
          }}
        />

        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="font-semibold text-ink">Change password</h2>
          {user.has_password ? (
            <div className="mt-4">
              <PasswordForm />
            </div>
          ) : (
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-surface-muted p-4 text-sm text-ink-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              You signed in with Google, so there is no password to change here.
            </p>
          )}
        </section>
      </div>
    </>
  );
}