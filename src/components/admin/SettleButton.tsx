"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "@/components/ui/Button";

export default function SettleButton({ sellerId, storeName, amount }: { sellerId: number; storeName: string; amount: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onClick() {
    if (!window.confirm(`Mark ${amount} commission from "${storeName}" as received?`)) return;
    setLoading(true);
    const res = await fetch("/api/admin/settlements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sellerId }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Could not settle");
    toast.success("Commission settled");
    router.refresh();
  }

  return (
    <Button size="sm" loading={loading} onClick={onClick}>
      Mark as received
    </Button>
  );
}