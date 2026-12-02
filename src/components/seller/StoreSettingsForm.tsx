"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import ImageUpload from "./ImageUpload";
import type { SellerRow } from "@/lib/seller";

export default function StoreSettingsForm({ seller }: { seller: SellerRow }) {
  const router = useRouter();
  const [logoUrl, setLogoUrl] = useState<string | null>(seller.logo_url);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoading(true);

    const res = await fetch("/api/seller/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        storeName: f.get("storeName"),
        description: String(f.get("description") ?? "") || null,
        address: String(f.get("address") ?? "") || null,
        logoUrl,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Could not save");
    toast.success("Store updated");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="space-y-5 rounded-2xl border border-line bg-white p-6">
        <Input label="Store name" name="storeName" defaultValue={seller.store_name} required />
        <Input label="Address" name="address" defaultValue={seller.address ?? ""} placeholder="Village, District" />
        <Textarea
          label="About your store"
          name="description"
          rows={5}
          defaultValue={seller.description ?? ""}
          placeholder="Tell customers about your farm or business"
        />
        <Button type="submit" loading={loading}>
          Save changes
        </Button>
      </div>

      <div className="h-fit rounded-2xl border border-line bg-white p-6">
        <ImageUpload label="Store logo" value={logoUrl} onChange={setLogoUrl} />
      </div>
    </form>
  );
}