import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { getAdminEmail } from "@/lib/blog/auth";
import { isDatabaseConfigured } from "@/lib/blog/db";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  if (!(await getAdminEmail())) redirect("/login?returnTo=%2Fadmin%2Fprojects%2Fnew");

  return (
    <main className="min-h-screen bg-background px-6 pb-20 pt-10 text-foreground">
      <div className="mx-auto max-w-4xl">
        <Link href="/admin/projects" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft size={16} /> Projects dashboard
        </Link>
        <h1 className="mb-8 mt-8 font-mono text-4xl font-bold">New project</h1>
        <ProjectForm databaseConfigured={isDatabaseConfigured()} />
      </div>
    </main>
  );
}
