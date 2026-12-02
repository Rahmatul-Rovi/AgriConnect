import Link from "next/link";
import { redirect } from "next/navigation";
import { Store, TrendingUp, Wallet, ShieldCheck, Check, Clock, XCircle, LogIn, Info } from "lucide-react";
import clsx from "clsx";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { businessTypeLabel } from "@/lib/seller-types";
import SellerApplicationForm from "@/components/seller/SellerApplicationForm";

export const dynamic = "force-dynamic";

const perks = [
  { icon: Store, title: "Your own store", desc: "Reach customers across the marketplace." },
  { icon: TrendingUp, title: "Business dashboard", desc: "Manage stock, orders and sales in one place." },
  { icon: Wallet, title: "Profit tracking", desc: "See expenses, commission and net profit clearly." },
  { icon: ShieldCheck, title: "Transparent commission", desc: "Know exactly what you earn on every sale." },
];

const steps = ["Login or sign up", "Fill the application", "Admin approval"];

export default async function BecomeSellerPage() {
  const session = await getSession();

  let current = 0; // 0 = login, 1 = form, 2 = waiting
  let panel: React.ReactNode;

  if (!session) {
    panel = (
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
          <LogIn className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-ink">Login to continue</h2>
        <p className="mt-2 text-sm text-ink-muted">
          You need an account to apply. It takes less than a minute, and you can use Google too.
        </p>
        <Link
          href="/login?next=/become-seller"
          className="mt-6 flex w-full items-center justify-center rounded-xl bg-primary-600 px-6 py-3 font-semibold text-white hover:bg-primary-700"
        >
          Login
        </Link>
        <Link
          href="/register?next=/become-seller"
          className="mt-3 flex w-full items-center justify-center rounded-xl border border-line bg-white px-6 py-3 font-semibold text-ink hover:bg-surface-muted"
        >
          Create a free account
        </Link>
      </div>
    );
  } else if (session.role === "admin") {
    panel = (
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
          <Info className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-ink">Admin account</h2>
        <p className="mt-2 text-sm text-ink-muted">Admin accounts manage the marketplace and cannot sell products.</p>
        <Link href="/admin" className="mt-5 inline-block font-semibold text-primary-700 hover:underline">
          Go to admin panel
        </Link>
      </div>
    );
  } else {
    const [seller] = await sql`SELECT id FROM sellers WHERE user_id = ${session.userId}`;
    if (seller || session.role === "seller") redirect("/seller");

    const [user] = await sql`SELECT phone FROM users WHERE id = ${session.userId}`;
    const [app] = await sql`
      SELECT store_name, business_type, status, reject_reason, created_at
      FROM seller_applications WHERE user_id = ${session.userId}
      ORDER BY created_at DESC LIMIT 1`;

    if (app?.status === "pending") {
      current = 2;
      panel = (
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <Clock className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-ink">Application under review</h2>
          <p className="mt-2 text-sm text-ink-muted">
            The admin has been notified. You will get a notification as soon as your store is approved.
          </p>
          <dl className="mt-6 space-y-2 rounded-xl bg-surface-muted p-4 text-left text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">Store</dt>
              <dd className="font-semibold text-ink">{app.store_name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">Type</dt>
              <dd className="font-medium text-ink">{businessTypeLabel(app.business_type)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">Submitted</dt>
              <dd className="font-medium text-ink">{formatDate(app.created_at)}</dd>
            </div>
          </dl>
        </div>
      );
    } else {
      current = 1;
      panel = (
        <>
          {app?.status === "rejected" && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Your previous application was not approved</p>
                <p className="mt-0.5">{app.reject_reason || "Please check your details and apply again."}</p>
              </div>
            </div>
          )}
          <h2 className="text-xl font-bold text-ink">Seller application</h2>
          <p className="mb-5 mt-1 text-sm text-ink-muted">Tell us about your business. The admin will review it.</p>
          <SellerApplicationForm defaultPhone={user?.phone ?? ""} />
        </>
      );
    }
  }

  return (
    <main>
      <section className="relative overflow-hidden bg-primary-900 text-white">
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-primary-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-10 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm text-primary-100 ring-1 ring-white/15">
            <Store className="h-4 w-4 text-accent-400" /> For farmers &amp; suppliers
          </span>
          <h1 className="mt-5 max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Start selling on <span className="text-accent-400">AgriConnect</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-primary-200">
            Open your own store, reach more buyers and track your business growth.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_460px]">
        <div>
          <h2 className="text-2xl font-bold text-ink">How it works</h2>
          <ol className="mt-6 space-y-4">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-4">
                <span
                  className={clsx(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                    i < current
                      ? "bg-primary-600 text-white"
                      : i === current
                      ? "bg-accent-400 text-primary-950"
                      : "bg-primary-50 text-primary-700"
                  )}
                >
                  {i < current ? <Check className="h-5 w-5" /> : i + 1}
                </span>
                <span className={clsx("font-medium", i === current ? "text-ink" : "text-ink-muted")}>{s}</span>
              </li>
            ))}
          </ol>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {perks.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-line bg-white p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-3 font-semibold text-ink">{title}</p>
                <p className="mt-1 text-sm text-ink-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="h-fit rounded-3xl border border-line bg-white p-7 shadow-xl shadow-primary-900/5 lg:sticky lg:top-24">
          {panel}
        </aside>
      </section>
    </main>
  );
}