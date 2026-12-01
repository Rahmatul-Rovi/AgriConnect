"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import clsx from "clsx";
import { ShoppingBag, Store } from "lucide-react";
import Input from "@/src/components/ui/Input";
import Button from "@/src/components/ui/Button";
import GoogleButton from "@/src/components/shared/GoogleButton";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"customer" | "seller">("customer");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const f = new FormData(e.currentTarget);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role,
        name: f.get("name"),
        email: f.get("email"),
        phone: f.get("phone") || undefined,
        password: f.get("password"),
        storeName: f.get("storeName") || undefined,
        address: f.get("address") || undefined,
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Registration failed");

    toast.success(role === "seller" ? "Account created! Waiting for admin approval." : "Account created!");
    router.push(data.redirect);
    router.refresh();
  }

  const options = [
    { value: "customer" as const, label: "Customer", desc: "Buy products", icon: ShoppingBag },
    { value: "seller" as const, label: "Seller", desc: "Sell products", icon: Store },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-ink">Create your account</h1>
      <p className="mt-2 text-ink-muted">Join the marketplace as a buyer or a seller.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {options.map(({ value, label, desc, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => setRole(value)}
            className={clsx(
              "rounded-xl border-2 p-4 text-left transition-all",
              role === value
                ? "border-primary-600 bg-primary-50"
                : "border-line bg-white hover:border-primary-300"
            )}
          >
            <Icon className={clsx("h-5 w-5", role === value ? "text-primary-700" : "text-ink-muted")} />
            <p className="mt-2 text-sm font-semibold text-ink">{label}</p>
            <p className="text-xs text-ink-muted">{desc}</p>
          </button>
        ))}
      </div>

      <div className="mt-8">
  <GoogleButton />
</div>
<div className="my-6 flex items-center gap-3 text-xs text-ink-muted">
  <span className="h-px flex-1 bg-line" /> OR <span className="h-px flex-1 bg-line" />
</div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Input label="Full name" name="name" placeholder="Your name" required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Email" name="email" type="email" placeholder="you@example.com" required />
          <Input label="Phone" name="phone" placeholder="01XXXXXXXXX" />
        </div>
        <Input label="Password" name="password" type="password" placeholder="Min 6 characters" required />

        {role === "seller" && (
          <div className="space-y-4 rounded-xl border border-primary-200 bg-primary-50/60 p-4">
            <p className="text-sm font-semibold text-primary-800">Store information</p>
            <Input label="Store name" name="storeName" placeholder="e.g. Rahim Agro Farm" required />
            <Input label="Store address" name="address" placeholder="Village, District" />
            <p className="text-xs text-primary-800/80">
              Your store will go live after the admin approves your account.
            </p>
          </div>
        )}

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary-700 hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}