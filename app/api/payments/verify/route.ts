import { NextResponse } from "next/server";
import { getSignedInUser } from "@/lib/blog/auth";
import { query, withTransaction } from "@/lib/blog/db";
import { razorpayCredentials, verifyCheckoutSignature } from "@/lib/blog/payments";

export async function POST(request: Request) {
  const user = await getSignedInUser();
  if (!user) return NextResponse.json({ error: "Sign in to verify payment." }, { status: 401 });
  try {
    if (!request.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "Expected application/json." }, { status: 415 });
    const body = await request.json();
    const orderId = body?.razorpay_order_id;
    const paymentId = body?.razorpay_payment_id;
    const signature = body?.razorpay_signature;
    if ([orderId, paymentId, signature].some((value) => typeof value !== "string" || value.length > 255)) return NextResponse.json({ error: "Invalid payment response." }, { status: 400 });
    const { rows } = await query<{ id: string; post_id: string; amount_paise: number; status: string; razorpay_payment_id: string | null }>("SELECT id, post_id, amount_paise, status, razorpay_payment_id FROM blog_purchases WHERE razorpay_order_id=$1 AND user_id=$2 LIMIT 1", [orderId, user.id]);
    const order = rows[0];
    if (!order) return NextResponse.json({ error: "Payment order not found." }, { status: 404 });
    if (!verifyCheckoutSignature(orderId, paymentId, signature)) return NextResponse.json({ error: "Payment signature could not be verified." }, { status: 400 });
    if (order.status !== "paid" && order.razorpay_payment_id && order.razorpay_payment_id !== paymentId) return NextResponse.json({ error: "Another payment is already linked to this order." }, { status: 409 });
    if (order.status !== "paid") {
      const linked = await query("UPDATE blog_purchases SET razorpay_payment_id=$1 WHERE id=$2 AND user_id=$3 AND status='created' AND (razorpay_payment_id IS NULL OR razorpay_payment_id=$1) RETURNING id", [paymentId, order.id, user.id]);
      if (!linked.rowCount) return NextResponse.json({ error: "Another payment is already linked to this order." }, { status: 409 });
    }
    if (order.status === "paid") return order.razorpay_payment_id === paymentId ? NextResponse.json({ ok: true, purchaseId: order.id, postId: order.post_id, amountPaise: Number(order.amount_paise) }) : NextResponse.json({ error: "Payment is already linked to another transaction." }, { status: 409 });
    const { keyId, keySecret } = razorpayCredentials();
    const authorization = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
    const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: authorization }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (paymentResponse.status === 429 || paymentResponse.status >= 500) return NextResponse.json({ pending: true, purchaseId: order.id, postId: order.post_id, message: "Payment status is temporarily unavailable. Do not pay again; checking again shortly." }, { status: 202 });
    let payment = await paymentResponse.json();
    if (paymentResponse.ok && payment.status === "authorized") {
      const captureResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/capture`, {
        method: "POST", headers: { Authorization: authorization, "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Number(order.amount_paise), currency: "INR" }), cache: "no-store", signal: AbortSignal.timeout(8000),
      });
      payment = await captureResponse.json();
      if (!captureResponse.ok && payment.status !== "captured") {
        const retryable = captureResponse.status === 429 || captureResponse.status >= 500 || payment.status === "authorized";
        if (retryable) return NextResponse.json({ pending: true, purchaseId: order.id, postId: order.post_id, message: "Payment capture is still processing. Do not pay again; checking again shortly." }, { status: 202 });
        return NextResponse.json({ error: "Payment capture failed. Do not retry payment; contact support if your bank was charged." }, { status: 409 });
      }
    }
    if (!paymentResponse.ok || payment.order_id !== orderId || payment.status !== "captured" || Number(payment.amount) !== Number(order.amount_paise) || payment.currency !== "INR") {
      return NextResponse.json({ error: "Payment is not captured or does not match this order." }, { status: 409 });
    }
    await withTransaction(async (client) => {
      const updated = await client.query(`UPDATE blog_purchases SET razorpay_payment_id=$1,status='paid',paid_at=now(),
        access_expires_at=CASE WHEN access_duration_seconds IS NULL THEN NULL ELSE now() + access_duration_seconds * interval '1 second' END
        WHERE razorpay_order_id=$2 AND user_id=$3 AND status='created' AND (razorpay_payment_id IS NULL OR razorpay_payment_id=$1)`, [paymentId, orderId, user.id]);
      if (!updated.rowCount) {
        const existing = await client.query("SELECT 1 FROM blog_purchases WHERE razorpay_order_id=$1 AND user_id=$2 AND status='paid' AND razorpay_payment_id=$3", [orderId, user.id, paymentId]);
        if (!existing.rowCount) throw new Error("Payment already linked to another transaction.");
      }
    });
    return NextResponse.json({ ok: true, purchaseId: order.id, postId: order.post_id, amountPaise: Number(order.amount_paise) });
  } catch {
    return NextResponse.json({ error: "Unable to verify payment. If your bank was charged, contact support." }, { status: 503 });
  }
}
