"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import { confirmDialog } from "@/lib/alert";

const flow: Record<string, { next: string; label: string }> = {
  pending: { next: "confirmed", label: "Confirm order" },
  confirmed: { next: "shipped", label: "Mark as shipped" },
  shipped: { next: "delivered", label: "Mark as delivered" },
};

export default function OrderActions({ orderId, status }: { orderId: number; status: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const step = flow[status];
  if (!step) return null;

  async function update(newStatus: string) {
    if (newStatus === "cancelled") {
      const ok = await confirmDialog({
        title: "Cancel this order?",
        text: "All products in this order will be cancelled and the stock will be restored.",
        confirmText: "Yes, cancel order",
        cancelText: "Keep order",
        danger: true,
      });
      if (!ok) return;
    }

    setLoading(true);
    const res = await fetch(`/api/seller/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Could not update");
    toast.success(`Order marked as ${newStatus}`);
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