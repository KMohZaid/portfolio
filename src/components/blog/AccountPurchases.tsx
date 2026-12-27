"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, LoaderCircle, ReceiptText } from "lucide-react";

type Purchase = { id: string; postId: string; title: string; slug: string; amountPaise: number; paidAt: string; accessExpiresAt: string | null };

export function AccountPurchases() {
  const searchParams = useSearchParams();
  const purchaseId = searchParams.get("purchaseId");
  const pendingReturn = searchParams.get("payment") === "pending";
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [pendingMessage, setPendingMessage] = useState(false);
  const [checkAgain, setCheckAgain] = useState(0);
  useEffect(() => {
    let active = true;
    async function loadPurchases() {
      const attempts = purchaseId ? 10 : 1;
      let confirmedPostId: string | null = null;
      for (let attempt = 0; attempt < attempts; attempt++) {
        const response = await fetch("/api/account/purchases", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Unable to load purchases.");
        if (!active) return;
        setPurchases(result.purchases);
        const matchingPurchase = result.purchases.find((purchase: Purchase) => purchase.id === purchaseId);
        if (matchingPurchase) {
          setPendingMessage(false);
          if (pendingReturn) window.location.assign(`/blog/${encodeURIComponent(matchingPurchase.slug)}?payment=success`);
          return;
        }
        if (!purchaseId) return;
        const statusResponse = await fetch("/api/payments/reconcile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ purchaseId }), cache: "no-store" });
        const status = await statusResponse.json();
        if (!statusResponse.ok) throw new Error(status.error ?? "Unable to check payment status.");
        if (status.status === "paid") {
          confirmedPostId = status.slug ?? null;
          if (confirmedPostId) break;
          continue;
        }
        if (attempt === 3) setPendingMessage(true);
        await new Promise((resolve) => setTimeout(resolve, Math.min(1500, 500 * (attempt + 1))));
      }
      if (active && confirmedPostId) window.location.assign(`/blog/${encodeURIComponent(confirmedPostId)}?payment=success`);
      else if (active && purchaseId) setPendingMessage(true);
    }
    void loadPurchases().catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load purchases."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [purchaseId, pendingReturn, checkAgain]);

  return <div className="mt-4">{pendingMessage && !loading && <p role="status" className="mb-3 text-sm text-muted-foreground">Payment confirmation is still pending. Your purchases are listed below; access will appear once Razorpay confirms payment. <button type="button" onClick={() => { setLoading(true); setPendingMessage(false); setCheckAgain((value) => value + 1); }} className="underline">Check again</button></p>}{loading ? <p className="inline-flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle size={15} className="animate-spin" />Loading purchases…</p> : error ? <p role="alert" className="text-sm text-destructive">{error}</p> : purchases.length === 0 ? <p className="text-sm text-muted-foreground">{pendingMessage ? "Payment confirmation is taking longer than expected. Access will be added once Razorpay confirms the payment." : "Purchased articles will appear here."}</p> : <div className="divide-y divide-border rounded-lg border border-border">{purchases.map((purchase) => <article key={purchase.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><h3 className="font-medium">{purchase.title}</h3><p className="mt-1 text-xs text-muted-foreground">Paid ₹{(purchase.amountPaise / 100).toFixed(2)} · {new Date(purchase.paidAt).toLocaleDateString()}{purchase.accessExpiresAt ? ` · Access until ${new Date(purchase.accessExpiresAt).toLocaleString()}` : " · Lifetime access"}</p></div><div className="flex gap-2"><Link href={`/blog/${purchase.slug}`} className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-sm hover:border-primary">View <ArrowUpRight size={14} /></Link><a href={`/api/account/purchases/${purchase.id}/invoice`} className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-sm hover:border-primary"><ReceiptText size={14} /> Invoice / receipt</a></div></article>)}</div>}</div>;
}
