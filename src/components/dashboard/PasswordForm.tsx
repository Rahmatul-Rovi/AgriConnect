"use client";

import { useState } from "react";
import { toast } from "sonner";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function PasswordForm() {
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);

    if (f.get("newPassword") !== f.get("confirm")) return toast.error("New passwords do not match");

    setLoading(true);
    const res = await fetch("/api/profile/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: f.get("currentPassword"), newPassword: f.get("newPassword") }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Could not change password");
    toast.success("Password changed");
    form.reset();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input label="Current password" name="currentPassword" type="password" required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="New password" name="newPassword" type="password" placeholder="Min 6 characters" required />
        <Input label="Confirm new password" name="confirm" type="password" required />
      </div>
      <Button type="submit" loading={loading}>
        Change password
      </Button>
    </form>
  );
}