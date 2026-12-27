import { NextResponse } from "next/server";
import { getSignedInUser } from "@/lib/blog/auth";
import { query, withTransaction } from "@/lib/blog/db";
import { razorpayCredentials } from "@/lib/blog/payments";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getSignedInUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  try {
    if (!request.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "Expected application/json." }, { status: 415 });
    const body = await request.json();
    const purchaseId = body?.purchaseId;
    if (typeof purchaseId !== "string" || !/^[0-9a-f-]{36}$/i.test(purchaseId)) return NextResponse.json({ error: "Invalid purchase." }, { status: 400 });
    const { rows } = await query<{ id: string; razorpay_payment_id: string | null; razorpay_order_id: string; amount_paise: number; status: string }>("SELECT id,razorpay_payment_id,razorpay_order_id,amount_paise,status FROM blog_purchases WHERE id=$1 AND user_id=$2 LIMIT 1", [purchaseId, user.id]);
    const purchase = rows[0];
    if (!purchase) return NextResponse.json({ error: "Purchase not found." }, { status: 404 });
    if (purchase.status === "paid") return NextResponse.json({ status: "paid" }, { headers: { "Cache-Control": "no-store" } });
    if (!purchase.razorpay_payment_id) return NextResponse.json({ status: purchase.status }, { headers: { "Cache-Control": "no-store" } });

    const { keyId, keySecret } = razorpayCredentials();
    const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(purchase.razorpay_payment_id)}`, {
      headers: { Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 429 || response.status >= 500) return NextResponse.json({ status: "created" }, { headers: { "Cache-Control": "no-store" } });
    const payment = await response.json();
    if (!response.ok || payment.id !== purchase.razorpay_payment_id || payment.order_id !== purchase.razorpay_order_id || Number(payment.amount) !== Number(purchase.amount_paise) || payment.currency !== "INR") return NextResponse.json({ status: "created" }, { headers: { "Cache-Control": "no-store" } });
    if (payment.status !== "captured") return NextResponse.json({ status: "created" }, { headers: { "Cache-Control": "no-store" } });
    await withTransaction(async (client) => {
      await client.query(`UPDATE blog_purchases SET status='paid',paid_at=coalesce(paid_at,now()),access_expires_at=CASE WHEN access_duration_seconds IS NULL THEN NULL ELSE coalesce(paid_at,now()) + access_duration_seconds * interval '1 second' END WHERE id=$1 AND user_id=$2 AND status='created' AND razorpay_payment_id=$3`, [purchase.id, user.id, purchase.razorpay_payment_id]);
    });
    return NextResponse.json({ status: "paid" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ status: "created" }, { headers: { "Cache-Control": "no-store" } });
  }
}
