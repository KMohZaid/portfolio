import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/blog/auth";
import { isDatabaseConfigured } from "@/lib/blog/db";
import { listAdminProjects, projectSlugInUse, saveProject, seedDefaultProjects } from "@/lib/projects/store";
import { projectSchema } from "@/lib/projects/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    const data = await listAdminProjects();
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    return NextResponse.json(
      { error: unauthorized ? "Unauthorized" : "Unable to load projects." },
      { status: unauthorized ? 401 : 503 },
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Configure PostgreSQL to create or edit projects." },
        { status: 503 },
      );
    }
    const body = await request.json();
    if (body?.action === "seed") {
      const inserted = await seedDefaultProjects();
      return NextResponse.json({ ok: true, inserted }, { status: 201 });
    }
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid project data." },
        { status: 400 },
      );
    }
    if (await projectSlugInUse(parsed.data.slug)) {
      return NextResponse.json({ error: "A project with this slug already exists." }, { status: 409 });
    }
    const project = await saveProject(parsed.data);
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    const message = error instanceof Error ? error.message : "Unable to save project.";
    const status = unauthorized ? 401 : message.startsWith("Cannot save references") ? 400 : 503;
    return NextResponse.json(
      { error: unauthorized ? "Unauthorized" : message },
      { status },
    );
  }
}
