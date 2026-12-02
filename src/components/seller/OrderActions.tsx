"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "@/components/ui/Button";

const flow: Record<string, { next: string; label: string }> = {
  pending: { next: "confirmed", label: "Confirm order" },
  confirmed: { next: "shipped", label: "Mark as shipped" },
  shipped: { next: "delivered", label: "Mark as delivered" },
};

export default function OrderActions({ itemId, status }: { itemId: number; status: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const step = flow[status];
  if (!step) return null;

  async function update(newStatus: string) {
    if (newStatus === "cancelled" && !window.confirm("Cancel this order item? Stock will be restored.")) return;
    setLoading(true);
    const res = await fetch(`/api/seller/orders/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Could not update");
    toast.success(`Marked as ${newStatus}`);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" loading={loading} onClick={() => update(step.next)}>
        {step.label}
      </Button>
      {(status === "pending" || status === "confirmed") && (
        <Button size="sm" variant="secondary" disabled={loading} onClick={() => update("cancelled")}>
          Cancel
        </Button>
      )}
    </div>
  );
}