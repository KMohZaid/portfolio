import { NextResponse } from "next/server";
import { listProjects } from "@/lib/projects/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await listProjects();
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Unable to load projects." }, { status: 503 });
  }
}
