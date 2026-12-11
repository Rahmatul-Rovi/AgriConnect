import Link from "next/link";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";
import CheckoutForm from "@/components/cart/CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/checkout");

  if (session.role === "admin") {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-ink">Customer account required</h1>
        <p className="mt-2 text-ink-muted">
          Seller and admin accounts can&apos;t place orders. Please login with a customer account.
        </p>
        <Link href="/" className="mt-6 inline-block font-semibold text-primary-700 hover:underline">
          Back to home
        </Link>
      </main>
    );
  }

 const [user] = await sql`SELECT name, phone, address FROM users WHERE id = ${session.userId}`;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-ink">Checkout</h1>
      <CheckoutForm defaultName={user?.name ?? ""} defaultPhone={user?.phone ?? ""} />
      <CheckoutForm defaultName={user?.name ?? ""} defaultPhone={user?.phone ?? ""} defaultAddress={user?.address ?? ""} />
    </main>
  );
}