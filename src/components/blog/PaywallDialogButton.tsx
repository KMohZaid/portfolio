"use client";

import { BadgeIndianRupee } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PaywallSettings } from "./PaywallSettings";

export function PaywallDialogButton({
  postId,
  initialSettings,
  paymentsConfigured = true,
}: {
  postId: string;
  initialSettings: { enabled: boolean; pricePaise: number; accessDurationSeconds: number | null; showExcerpt: boolean; showThumbnail: boolean };
  paymentsConfigured?: boolean;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:border-primary hover:text-primary"
        >
          <BadgeIndianRupee size={16} />
          {paymentsConfigured ? "Paid access" : "Paid access (unconfigured)"}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Paid article settings</DialogTitle>
          <DialogDescription>
            {paymentsConfigured
              ? "Set the price and duration of access for this article."
              : "Payment not configured. Configure Razorpay credentials on the server to accept payments."}
          </DialogDescription>
        </DialogHeader>
        <PaywallSettings postId={postId} initialSettings={initialSettings} paymentsConfigured={paymentsConfigured} compact />
      </DialogContent>
    </Dialog>
  );
}
