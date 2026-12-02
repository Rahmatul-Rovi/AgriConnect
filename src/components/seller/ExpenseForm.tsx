"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";

export default function ExpenseForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState("");

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setLoading(true);

    const res = await fetch("/api/seller/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: f.get("type"),
        title: f.get("title"),
        amount: Number(f.get("amount")),
        expenseDate: date,
        note: String(f.get("note") ?? "") || null,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Could not save expense");
    toast.success("Expense added");
    form.reset();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Select label="Type" name="type" defaultValue="procurement">
        <option value="procurement">Procurement cost (product kena)</option>
        <option value="other">Other expense (transport, labour...)</option>
      </Select>
      <Input label="Title" name="title" placeholder="e.g. Bought 500kg rice from farm" required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Amount (৳)" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required />
        <Input label="Date" name="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      </div>
      <Input label="Note (optional)" name="note" placeholder="Any detail" />
      <Button type="submit" loading={loading} className="w-full">
        Add expense
      </Button>
    </form>
  );
}