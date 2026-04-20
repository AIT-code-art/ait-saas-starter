"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function BillingActions({ plan }: { plan: "free" | "pro" }) {
  const [isPending, startTransition] = useTransition();

  function openCheckout() {
    startTransition(async () => {
      const res = await fetch("/api/billing/checkout", { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error ?? "Failed to start checkout");
        return;
      }
      const { url } = await res.json();
      if (url) window.location.href = url;
    });
  }

  function openPortal() {
    startTransition(async () => {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error ?? "Failed to open customer portal");
        return;
      }
      const { url } = await res.json();
      if (url) window.location.href = url;
    });
  }

  return (
    <div className="flex flex-wrap gap-3">
      {plan === "free" ? (
        <Button onClick={openCheckout} disabled={isPending}>
          {isPending ? "Redirecting…" : "Upgrade to Pro"}
        </Button>
      ) : (
        <Button
          onClick={openPortal}
          disabled={isPending}
          variant="outline"
        >
          {isPending ? "Opening…" : "Manage subscription"}
        </Button>
      )}
    </div>
  );
}
