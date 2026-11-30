import LogoutButton from "@/src/components/shared/LogoutButton";
import { getSession } from "@/src/lib/auth";

export default async function SellerPage() {
  const session = await getSession();
  return (
    <main className="mx-auto max-w-5xl p-8">
      <div className="flex items-center justify-between rounded-2xl border border-line bg-white p-6">
        <div>
          <p className="text-sm text-ink-muted">Seller Dashboard</p>
          <h1 className="text-2xl font-bold">Hello, {session?.name} 🧑‍🌾</h1>
        </div>
        <LogoutButton />
      </div>
    </main>
  );
}