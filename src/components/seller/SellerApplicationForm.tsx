"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import { BUSINESS_TYPES } from "@/lib/seller-types";
import { confirmDialog, showLoading, showSuccess, showError } from "@/lib/alert";

export default function SellerApplicationForm({ defaultPhone }: { defaultPhone: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const storeName = String(f.get("storeName") ?? "");

    const ok = await confirmDialog({
      title: "Submit application?",
      text: `"${storeName}" will be sent to the admin for review.`,
      confirmText: "Yes, submit",
    });
    if (!ok) return;

    setLoading(true);
    showLoading("Submitting your application...");

    let res: Response;
    try {
      res = await fetch("/api/seller-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName,
          businessType: f.get("businessType"),
          phone: f.get("phone"),
          address: f.get("address"),
          description: String(f.get("description") ?? "") || null,
        }),
      });
    } catch {
      setLoading(false);
      return showError("Network problem. Please try again.");
    }
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return showError(data.error ?? "Could not submit application");

    await showSuccess("Application submitted!", "The admin will review it. You will get a notification.");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input label="Store name" name="storeName" placeholder="e.g. Rahim Agro Farm" required />

      <Select label="What best describes you?" name="businessType" defaultValue="" required>
        <option value="" disabled>
          Select business type
        </option>
        {BUSINESS_TYPES.map((b) => (
          <option key={b.value} value={b.value}>
            {b.label}
          </option>
        ))}
      </Select>

      <Input
        label="Contact phone"
        name="phone"
        defaultValue={defaultPhone}
        placeholder="01XXXXXXXXX"
        required
      />

      <Textarea
        label="Store address"
        name="address"
        rows={2}
        placeholder="Village / area, upazila, district"
        required
      />

      <Textarea
        label="About your business (optional)"
        name="description"
        rows={3}
        placeholder="What do you grow or supply? How long have you been doing it?"
      />

      <Button type="submit" size="lg" loading={loading} className="w-full">
        Submit application
      </Button>
    </form>
  );
}