import { NextResponse } from "next/server";
import { getSignedInUser } from "@/lib/blog/auth";
import { query } from "@/lib/blog/db";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const user = await getSignedInUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const purchaseId = new URL(request.url).searchParams.get("purchaseId");
  if (!purchaseId || !/^[0-9a-f-]{36}$/i.test(purchaseId)) return NextResponse.json({ error: "Invalid purchase." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  const { rows } = await query<{ post_id: string; slug: string; status: string }>("SELECT p.post_id,b.slug,p.status FROM blog_purchases p JOIN blog_posts b ON b.id=p.post_id WHERE p.id=$1 AND p.user_id=$2 LIMIT 1", [purchaseId, user.id]);
  if (!rows[0]) return NextResponse.json({ error: "Purchase not found." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ status: rows[0].status, postId: rows[0].post_id, ...(rows[0].status === "paid" ? { slug: rows[0].slug } : {}) }, { headers: { "Cache-Control": "no-store" } });
}
