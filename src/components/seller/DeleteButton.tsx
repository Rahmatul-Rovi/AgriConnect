"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { confirmDialog, showLoading, showSuccess, showError } from "@/lib/alert";

export default function DeleteButton({
  endpoint,
  confirmText,
  title = "Are you sure?",
  successText = "Deleted successfully",
}: {
  endpoint: string;
  confirmText: string;
  title?: string;
  successText?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onClick() {
    const ok = await confirmDialog({
      title,
      text: confirmText,
      confirmText: "Yes, delete",
      danger: true,
    });
    if (!ok) return;

    setLoading(true);
    showLoading("Deleting...");

    let res: Response;
    try {
      res = await fetch(endpoint, { method: "DELETE" });
    } catch {
      setLoading(false);
      return showError("Network problem. Please try again.");
    }
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return showError(data.error ?? "Could not delete");

    await showSuccess(successText);
    router.refresh();
  }

  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
      aria-label="Delete"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}