"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import GoogleButton from "@/components/shared/GoogleButton";

function safeNext(n: string | null) {
  return n && n.startsWith("/") && !n.startsWith("//") ? n : null;
}

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const f = new FormData(e.currentTarget);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: f.get("name"),
        email: f.get("email"),
        phone: f.get("phone") || undefined,
        password: f.get("password"),
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Registration failed");

    toast.success("Account created! Welcome to AgriConnect.");
    router.push(next ?? data.redirect);
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-ink">Create your account</h1>
      <p className="mt-2 text-ink-muted">Join AgriConnect to buy fresh products, or apply to sell later.</p>

      <div className="mt-8">
        <GoogleButton label="Sign up with Google" next={next ?? undefined} />
      </div>
      <div className="my-6 flex items-center gap-3 text-xs text-ink-muted">
        <span className="h-px flex-1 bg-line" /> OR <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Input label="Full name" name="name" placeholder="Your name" required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Email" name="email" type="email" placeholder="you@example.com" required />
          <Input label="Phone (optional)" name="phone" placeholder="01XXXXXXXXX" />
        </div>
        <Input label="Password" name="password" type="password" placeholder="Min 6 characters" required />

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="font-semibold text-primary-700 hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}