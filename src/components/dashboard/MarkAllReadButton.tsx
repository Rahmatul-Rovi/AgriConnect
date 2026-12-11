"use client";

import { useRouter } from "next/navigation";
import { CheckCheck } from "lucide-react";
import Button from "@/components/ui/Button";

export default function MarkAllReadButton() {
  const router = useRouter();

  async function onClick() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    router.refresh();
  }

  return (
    <Button variant="secondary" size="sm" onClick={onClick}>
      <CheckCheck className="h-4 w-4" /> Mark all as read
    </Button>
  );
}