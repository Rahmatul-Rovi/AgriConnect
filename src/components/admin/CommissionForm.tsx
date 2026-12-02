"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";

export default function CommissionForm({ sellers }: { sellers: { id: number; store_name: string }[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<"percentage" | "fixed">("percentage");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const target = String(f.get("target") ?? "");
    setLoading(true);

    const res = await fetch("/api/admin/commission", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sellerId: target ? Number(target) : null,
        type,
        value: Number(f.get("value")),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Could not save rule");
    toast.success("Commission rule saved");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Select label="Applies to" name="target" defaultValue="">
        <option value="">All sellers (default rule)</option>
        {sellers.map((s) => (
          <option key={s.id} value={s.id}>
            Only: {s.store_name}
          </option>
        ))}
      </Select>

      <Select label="Commission type" value={type} onChange={(e) => setType(e.target.value as "percentage" | "fixed")}>
        <option value="percentage">Percentage (%) of sale</option>
        <option value="fixed">Fixed amount (৳) per order item</option>
      </Select>

      <Input
        label={type === "percentage" ? "Percentage (%)" : "Amount (৳)"}
        name="value"
        type="number"
        step="0.01"
        min="0"
        max={type === "percentage" ? 100 : undefined}
        placeholder={type === "percentage" ? "5" : "20"}
        required
      />

      <Button type="submit" loading={loading} className="w-full">
        Save rule
      </Button>
    </form>
  );
}