import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ExternalLink, FolderPlus, Image as ImageIcon, Link2, Pencil, Star, UserRound } from "lucide-react";
import { AdminNavTabs } from "@/components/admin/AdminNavTabs";
import { DeleteProjectButton } from "@/components/projects/DeleteProjectButton";
import { SeedProjectsButton } from "@/components/projects/SeedProjectsButton";
import { getAdminEmail } from "@/lib/blog/auth";
import { isDatabaseConfigured } from "@/lib/blog/db";
import { listAdminProjects } from "@/lib/projects/store";
import { getProjectSection, PROJECT_STATUS_META } from "@/lib/projects/types";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const email = await getAdminEmail();
  if (!email) redirect("/login?returnTo=%2Fadmin%2Fprojects");

  const dbConfigured = isDatabaseConfigured();
  let projects: Awaited<ReturnType<typeof listAdminProjects>>["projects"] = [];
  let source: "database" | "default" = "default";
  let tableMissing = false;
  let error = "";

  try {
    const result = await listAdminProjects();
    projects = result.projects;
    source = result.source;
    tableMissing = result.tableMissing;
  } catch (cause) {
    error = cause instanceof Error ? cause.message : "Unable to load projects.";
  }

  const released = projects.filter((project) => getProjectSection(project.status) === "released");
  const upcoming = projects.filter((project) => getProjectSection(project.status) === "upcoming");

  return (
    <main className="min-h-screen bg-transparent px-6 pb-20 pt-10 text-foreground">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft size={16} /> Portfolio
        </Link>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-sm text-primary">admin · {email}</p>
            <h1 className="mt-2 font-mono text-4xl font-bold">Projects dashboard</h1>
            <p className="mt-2 text-muted-foreground">
              Add, edit, reorder, and attach Desktop/Mobile screenshots or typed links for your portfolio showcase.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/account" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:border-primary">
              <UserRound size={16} /> Account
            </Link>
            <Link href="/projects" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:border-primary">
              <ExternalLink size={16} /> View projects
            </Link>
            <Link href="/admin/projects/new" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
              <FolderPlus size={16} /> New project
            </Link>
          </div>
        </div>

        <form action="/api/auth/logout" method="post" className="mt-4">
          <button className="text-sm text-muted-foreground hover:text-foreground">Sign out</button>
        </form>

        <AdminNavTabs active="projects" />

        {!dbConfigured && (
          <div role="status" className="mt-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
            Database is not configured. Showing bundled starter projects in read-only mode. Configure PostgreSQL and apply <code className="font-mono">migrations/007_projects.sql</code> to save edits.
          </div>
        )}

        {tableMissing && (
          <div role="status" className="mt-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
            The <code className="font-mono">portfolio_projects</code> table has not been created yet. Apply <code className="font-mono">migrations/007_projects.sql</code> to enable project persistence.
          </div>
        )}

        {dbConfigured && !tableMissing && source === "database" && projects.length === 0 && (
          <div className="mt-6 rounded-xl border border-border bg-card p-6">
            <p className="font-mono text-sm font-medium text-foreground">No database projects saved yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              The public page currently shows your bundled starter projects. Import them into PostgreSQL to customize them from the dashboard, or create a brand new project.
            </p>
            <div className="mt-4">
              <SeedProjectsButton />
            </div>
          </div>
        )}

        {error && <p className="mt-6 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}

        {[
          { heading: "Released", subtitle: "Maintaining, Actively Building, and Completed projects", items: released },
          { heading: "Upcoming", subtitle: "Planned ideas and roadmap items", items: upcoming },
        ].map((group) => (
          <section key={group.heading} className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div>
                <h2 className="font-mono text-lg font-semibold">
                  {group.heading} <span className="text-sm text-muted-foreground">({group.items.length})</span>
                </h2>
                <p className="text-xs text-muted-foreground">{group.subtitle}</p>
              </div>
            </div>

            {group.items.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground">No projects in this section.</p>
            ) : (
              <div className="divide-y divide-border">
                {group.items.map((project) => {
                  const isDbRow = /^[0-9a-f-]{36}$/i.test(project.id);
                  const preview = project.media[0];
                  return (
                    <article key={project.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
                      {preview ? (
                        <img
                          src={preview.url}
                          alt={preview.alt || project.name}
                          className="h-24 w-full shrink-0 rounded-lg border border-border bg-zinc-950 object-cover object-top sm:w-40"
                        />
                      ) : (
                        <div className="flex h-24 w-full shrink-0 items-center justify-center rounded-lg border border-dashed border-border bg-background/60 font-mono text-xs text-muted-foreground sm:w-40">
                          No image
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-mono text-lg font-semibold text-primary">{project.name}</h3>
                          <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 font-mono text-xs text-foreground">
                            {PROJECT_STATUS_META[project.status].label}
                          </span>
                          {project.featured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 font-mono text-xs text-primary">
                              <Star size={11} /> Homepage
                            </span>
                          )}
                          {!isDbRow && (
                            <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                              bundled
                            </span>
                          )}
                        </div>
                        {project.tagline && <p className="mt-1 text-sm text-foreground/85">{project.tagline}</p>}
                        <div className="mt-2 flex flex-wrap items-center gap-4 font-mono text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <ImageIcon size={13} /> {project.media.length} screenshot{project.media.length === 1 ? "" : "s"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Link2 size={13} /> {project.links.length} link{project.links.length === 1 ? "" : "s"}
                          </span>
                          <span>order: {project.sortOrder}</span>
                        </div>
                        {project.tags.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {project.tags.map((tag) => (
                              <span key={tag} className="rounded-full bg-primary/10 px-2.5 py-0.5 font-mono text-xs text-primary">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                        {isDbRow && (
                          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                            <Link
                              href={`/admin/projects/edit/${project.id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:border-primary hover:text-primary"
                            >
                              <Pencil size={15} /> Edit
                            </Link>
                            <DeleteProjectButton id={project.id} name={project.name} />
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
