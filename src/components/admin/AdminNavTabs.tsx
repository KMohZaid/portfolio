import Link from "next/link";
import { BookOpen, FolderGit2 } from "lucide-react";

export function AdminNavTabs({ active }: { active: "posts" | "projects" }) {
  return (
    <nav aria-label="Admin sections" className="mt-6 flex flex-wrap items-center gap-2 border-b border-border pb-4">
      <Link
        href="/admin"
        aria-current={active === "posts" ? "page" : undefined}
        className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-mono text-sm transition-colors ${
          active === "posts"
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
        }`}
      >
        <BookOpen size={15} />
        <span>Blog posts</span>
      </Link>
      <Link
        href="/admin/projects"
        aria-current={active === "projects" ? "page" : undefined}
        className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-mono text-sm transition-colors ${
          active === "projects"
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
        }`}
      >
        <FolderGit2 size={15} />
        <span>Projects</span>
      </Link>
    </nav>
  );
}
