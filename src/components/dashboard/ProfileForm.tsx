"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import AvatarUpload from "./AvatarUpload";

export default function ProfileForm({
  user,
}: {
  user: { name: string; email: string; phone: string; address: string; avatarUrl: string | null };
}) {
  const router = useRouter();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatarUrl);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoading(true);

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: f.get("name"),
        phone: String(f.get("phone") ?? "") || null,
        address: String(f.get("address") ?? "") || null,
        avatarUrl,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Could not save profile");
    toast.success("Profile updated");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 rounded-2xl border border-line bg-white p-6">
      <AvatarUpload name={user.name} value={avatarUrl} onChange={setAvatarUrl} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Full name" name="name" defaultValue={user.name} required />
        <Input label="Phone" name="phone" defaultValue={user.phone} placeholder="01XXXXXXXXX" />
      </div>

      <div className="space-y-1.5">
        <Input label="Email" name="email" defaultValue={user.email} disabled />
        <p className="text-xs text-ink-muted">Email cannot be changed.</p>
      </div>

      <Textarea
        label="Default delivery address"
        name="address"
        rows={3}
        defaultValue={user.address}
        placeholder="House, road, area, district. Checkout e auto-fill hobe"
      />

      <Button type="submit" loading={loading}>
        Save changes
      </Button>
    </form>
  );
}