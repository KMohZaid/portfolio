"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRazorpay, type RazorpayOrderOptions } from "react-razorpay";
import { CreditCard, LoaderCircle } from "lucide-react";

type CheckoutProps = { postId: string; slug: string; title: string; pricePaise: number };
type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

export function RazorpayCheckout({ postId, slug, title, pricePaise }: CheckoutProps) {
  const { error: checkoutError, isLoading, Razorpay } = useRazorpay();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [paymentAvailable, setPaymentAvailable] = useState<boolean | null>(null);
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<{ payment: RazorpayResult; purchaseId?: string } | null>(null);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [retryCheck, setRetryCheck] = useState(0);

  useEffect(() => {
    let active = true;
    void fetch("/api/payments/orders", { cache: "no-store" }).then((response) => response.json()).then((result: { isPaymentIntegrationAvailable?: boolean }) => {
      if (active) setPaymentAvailable(result.isPaymentIntegrationAvailable === true);
    }).catch(() => { if (active) setPaymentAvailable(false); }).finally(() => { if (active) setAvailabilityChecked(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!pendingPayment) return;
    if (!pendingPayment.purchaseId) {
      setCheckingPayment(true);
      const timer = setTimeout(() => {
        void fetch("/api/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pendingPayment.payment), cache: "no-store" })
          .then(async (response) => {
            const result = await response.json();
            if (response.status === 202 && result.pending && result.purchaseId) {
              setPendingPayment({ payment: pendingPayment.payment, purchaseId: result.purchaseId });
              return;
            }
            if (response.ok && result.purchaseId) {
              window.location.assign(`/blog/${encodeURIComponent(slug)}?payment=success`);
              return;
            }
            if (result.purchaseId) {
              setPendingPayment({ payment: pendingPayment.payment, purchaseId: result.purchaseId });
              return;
            }
            setError("Payment verification is still unavailable. Do not pay again; contact support if your bank was charged.");
            setCheckingPayment(false);
            setBusy(true);
          })
          .catch(() => {
            setError("Payment verification is still unavailable. Do not pay again; contact support if your bank was charged.");
            setCheckingPayment(false);
            setBusy(true);
          });
      }, Math.min(8000, 1000 * (retryCheck + 1)));
      return () => clearTimeout(timer);
    }
    if (retryCheck >= 30) {
      setCheckingPayment(false);
      setBusy(false);
      setError("Automatic payment checks stopped. Do not pay again; check your account for payment status.");
      return;
    }
    setCheckingPayment(true);
    const delayMs = Math.min(8000, 1000 * (retryCheck + 1));
    const timer = setTimeout(() => {
      void fetch("/api/payments/reconcile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ purchaseId: pendingPayment.purchaseId }), cache: "no-store" })
        .then(async (response) => {
          const result = await response.json();
          if (!response.ok) throw new Error(result.error ?? "Payment status check failed.");
          if (result.status === "paid") {
            window.location.assign(`/blog/${encodeURIComponent(result.slug ?? slug)}?payment=success`);
            return;
          }
          setRetryCheck((current) => current + 1);
        })
        .catch(() => setRetryCheck((current) => current + 1));
    }, delayMs);
    return () => { clearTimeout(timer); };
  }, [pendingPayment, retryCheck, slug]);

  async function purchase() {
    setBusy(true);
    setError("");
    try {
      if (paymentAvailable !== true) throw new Error("Payments are temporarily unavailable. Please try again later.");
      if (!Razorpay) throw new Error(checkoutError ?? "Razorpay Checkout could not be loaded. Check your connection and try again.");
      const orderResponse = await fetch("/api/payments/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postId }) });
      const order = await orderResponse.json();
      if (order.isPaymentIntegrationAvailable === false) setPaymentAvailable(false);
      else if (order.isPaymentIntegrationAvailable === true) setPaymentAvailable(true);
      if (!orderResponse.ok) throw new Error(order.error ?? "Unable to start checkout.");
      const options: RazorpayOrderOptions = {
        key: order.keyId, amount: order.amount, currency: order.currency, name: order.name,
        description: order.description || title, order_id: order.orderId, theme: { color: "#a855f7" },
        modal: { ondismiss: () => { if (!pendingPayment) setBusy(false); } },
        handler: async (payment: RazorpayResult) => {
          try {
            setError("Payment received. Confirming access…");
            const verification = await fetch("/api/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payment), keepalive: true });
            const result = await verification.json();
            if (verification.status === 202 && result.pending === true && result.purchaseId) {
              setPendingPayment({ payment, purchaseId: result.purchaseId });
              setError("Payment is processing. Do not pay again; we’ll check for confirmation automatically.");
              setBusy(true);
              return;
            }
            if (!verification.ok) {
              if (result.purchaseId) setPendingPayment({ payment, purchaseId: result.purchaseId });
              else setPendingPayment({ payment });
              setBusy(true);
              setError("Payment response is being reconciled. Do not pay again; access will update after confirmation.");
              return;
            }
            if (!result.purchaseId) throw new Error("Payment was confirmed but the purchase reference is missing. Contact support.");
            window.location.assign(`/blog/${encodeURIComponent(slug)}?payment=success`);
          } catch {
            setPendingPayment({ payment });
            setBusy(true);
            setError("Payment response is being reconciled. Do not pay again; contact support if your bank was charged.");
          }
        },
      };
      const checkout = new Razorpay(options);
      checkout.on("payment.failed", (event) => { setError(event.error?.description ?? "Payment failed. You can try again."); setBusy(false); });
      checkout.open();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to start checkout.");
      setBusy(false);
    }
  }

  return <div><button type="button" disabled={busy || checkingPayment || Boolean(pendingPayment) || isLoading || paymentAvailable !== true} onClick={() => void purchase()} className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"><CreditCard size={17} />{(busy || checkingPayment || isLoading) && <LoaderCircle size={16} className="animate-spin" />}{checkingPayment ? "Checking payment…" : !availabilityChecked ? "Checking payments…" : paymentAvailable !== true ? "Payments unavailable" : busy ? "Opening secure checkout…" : `Unlock for ₹${(pricePaise / 100).toFixed(2)}`}</button>{(error || checkoutError) && <p role="alert" className="mt-2 text-sm text-destructive">{error || checkoutError}</p>}{pendingPayment && retryCheck >= 30 && <p role="status" className="mt-2 text-sm text-muted-foreground">Automatic checks have stopped. Do not pay again; view your account for the latest payment status.</p>}{pendingPayment && !pendingPayment.purchaseId && <p role="status" className="mt-2 text-sm text-muted-foreground">Payment confirmation is unavailable. Do not pay again; contact support if charged.</p>}{pendingPayment && pendingPayment.purchaseId && retryCheck >= 30 && <Link href={`/account?payment=pending&purchaseId=${encodeURIComponent(pendingPayment.purchaseId)}`} className="mt-2 inline-flex text-sm text-primary underline">Check payment status in your account</Link>}</div>;
}
