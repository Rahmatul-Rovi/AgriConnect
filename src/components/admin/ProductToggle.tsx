"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function ProductToggle({ productId, isActive }: { productId: number; isActive: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onClick() {
    setLoading(true);
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Could not update");
    toast.success(isActive ? "Product hidden" : "Product visible");
    router.refresh();
  }

  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
        isActive
          ? "bg-red-50 text-red-700 hover:bg-red-100"
          : "bg-primary-50 text-primary-700 hover:bg-primary-100"
      }`}
    >
      {isActive ? "Hide" : "Show"}
    </button>
  );
}