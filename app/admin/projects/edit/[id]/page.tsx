import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { getAdminEmail } from "@/lib/blog/auth";
import { isDatabaseConfigured } from "@/lib/blog/db";
import { getProjectById } from "@/lib/projects/store";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await getAdminEmail())) redirect(`/login?returnTo=${encodeURIComponent(`/admin/projects/edit/${id}`)}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  let project;
  try {
    project = await getProjectById(id);
  } catch {
    notFound();
  }
  if (!project) notFound();

  return (
    <main className="min-h-screen bg-background px-6 pb-20 pt-10 text-foreground">
      <div className="mx-auto max-w-4xl">
        <Link href="/admin/projects" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft size={16} /> Projects dashboard
        </Link>
        <h1 className="mb-8 mt-8 font-mono text-4xl font-bold">Edit project</h1>
        <ProjectForm project={project} databaseConfigured={isDatabaseConfigured()} />
      </div>
    </main>
  );
}
