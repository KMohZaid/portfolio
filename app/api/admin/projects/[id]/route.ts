import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/blog/auth";
import { isDatabaseConfigured } from "@/lib/blog/db";
import { deleteProject, getProjectById, projectSlugInUse, saveProject } from "@/lib/projects/store";
import { projectSchema } from "@/lib/projects/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f-]{36}$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const project = await getProjectById(id);
    if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    return NextResponse.json({ project }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    return NextResponse.json(
      { error: unauthorized ? "Unauthorized" : "Unable to load project." },
      { status: unauthorized ? 401 : 503 },
    );
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Configure PostgreSQL to edit projects." },
        { status: 503 },
      );
    }
    const { id } = await params;
    if (!UUID_RE.test(id)) return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
    const body = await request.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid project data." },
        { status: 400 },
      );
    }
    if (await projectSlugInUse(parsed.data.slug, id)) {
      return NextResponse.json({ error: "Another project already uses this slug." }, { status: 409 });
    }
    const project = await saveProject(parsed.data, id);
    return NextResponse.json({ project });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    const message = error instanceof Error ? error.message : "Unable to update project.";
    const status = unauthorized
      ? 401
      : message === "Project not found"
        ? 404
        : message.startsWith("Cannot save references")
          ? 400
          : 503;
    return NextResponse.json({ error: unauthorized ? "Unauthorized" : message }, { status });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Configure PostgreSQL to delete projects." },
        { status: 503 },
      );
    }
    const { id } = await params;
    if (!UUID_RE.test(id)) return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
    const deleted = await deleteProject(id);
    if (!deleted) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "Unauthorized";
    return NextResponse.json(
      { error: unauthorized ? "Unauthorized" : "Unable to delete project." },
      { status: unauthorized ? 401 : 503 },
    );
  }
}
