"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Button from "@/components/ui/Button";

export default function SellerActions({ sellerId, status }: { sellerId: number; status: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function update(newStatus: "approved" | "suspended", confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setLoading(true);
    const res = await fetch(`/api/admin/sellers/${sellerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Could not update seller");
    toast.success(newStatus === "approved" ? "Seller approved" : "Seller suspended");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status === "pending" && (
        <>
          <Button size="sm" loading={loading} onClick={() => update("approved")}>
            Approve
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={loading}
            onClick={() => update("suspended", "Reject this seller? Their store will stay blocked.")}
          >
            Reject
          </Button>
        </>
      )}
      {status === "approved" && (
        <Button
          size="sm"
          variant="danger"
          loading={loading}
          onClick={() => update("suspended", "Suspend this seller? All their products will be hidden from the marketplace.")}
        >
          Suspend
        </Button>
      )}
      {status === "suspended" && (
        <Button size="sm" loading={loading} onClick={() => update("approved")}>
          Re-approve
        </Button>
      )}
    </div>
  );
}