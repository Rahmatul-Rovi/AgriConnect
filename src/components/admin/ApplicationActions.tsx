"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { confirmDialog, promptReason, showLoading, showSuccess, showError } from "@/lib/alert";

export default function ApplicationActions({ id, storeName }: { id: number; storeName: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function send(body: { action: "approve" | "reject"; reason?: string }, loadingText: string, doneText: string) {
    setBusy(true);
    showLoading(loadingText);
    let res: Response;
    try {
      res = await fetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch {
      setBusy(false);
      return showError("Network problem. Please try again.");
    }
    const data = await res.json().catch(() => ({}));
    setBusy(false);

    if (!res.ok) return showError(data.error ?? "Could not update application");
    await showSuccess(doneText);
    router.refresh();
  }

  async function approve() {
    const ok = await confirmDialog({
      title: "Approve this seller?",
      text: `"${storeName}" will be created and the user will become a seller right away.`,
      confirmText: "Yes, approve",
    });
    if (!ok) return;
    await send({ action: "approve" }, "Approving...", "Seller approved!");
  }

  async function reject() {
    const reason = await promptReason({
      title: "Reject application?",
      text: "Tell the applicant why. They will see this in their notification.",
      placeholder: "e.g. Please provide a valid address",
      confirmText: "Reject",
    });
    if (reason === null) return;
    await send({ action: "reject", reason }, "Rejecting...", "Application rejected");
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" loading={busy} onClick={approve}>
        Approve
      </Button>
      <Button size="sm" variant="secondary" disabled={busy} onClick={reject}>
        Reject
      </Button>
    </div>
  );
}