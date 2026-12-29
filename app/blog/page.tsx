import Link from "next/link";
import { ArrowLeft, BookOpen, FolderGit2, Sparkles, Terminal } from "lucide-react";
import { BlogIndexControls } from "@/components/blog/BlogIndexControls";
import { Header } from "@/components/Header";
import { MouseSpotlight } from "@/components/MouseSpotlight";
import { listPosts } from "@/lib/blog/posts";
import config from "@/config.json";
import { getSignedInUser, isAdminUser } from "@/lib/blog/auth";
import { isDatabaseConfigured, query } from "@/lib/blog/db";

export const dynamic = "force-dynamic";

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ tag?: string | string[] }> }) {
  const params = await searchParams;
  const initialTag = typeof params.tag === "string" ? params.tag : "";
  let posts = [];
  let purchasedPostIds: string[] = [];
  let isAdmin = false;
  let databaseError = false;
  try {
    const user = await getSignedInUser();
    const adminEmail = isAdminUser(user);
    isAdmin = Boolean(adminEmail);
    posts = await listPosts(false, "", "", user?.id, isAdmin);
    if (isDatabaseConfigured() && user?.id && posts.length) {
      const postIds = posts.map((post) => post._id).filter((id): id is string => Boolean(id) && /^[0-9a-f-]{36}$/i.test(id));
      if (postIds.length) {
        const { rows } = await query<{ post_id: string }>("SELECT DISTINCT post_id FROM blog_purchases WHERE user_id=$1 AND post_id=ANY($2::uuid[]) AND status='paid' AND (access_expires_at IS NULL OR access_expires_at > now())", [user.id, postIds]);
        purchasedPostIds = rows.map((row) => row.post_id);
      }
    }
    if (isDatabaseConfigured() && isAdmin && posts.length) {
      const postIds = posts.map((post) => post._id).filter((id): id is string => Boolean(id) && /^[0-9a-f-]{36}$/i.test(id));
      if (postIds.length) {
        const { rows } = await query<{ post_id: string }>("SELECT post_id FROM blog_post_paywalls WHERE enabled=true AND post_id=ANY($1::uuid[])", [postIds]);
        const paidIds = new Set(rows.map((row) => row.post_id));
        posts = posts.map((post) => ({ ...post, isPaid: Boolean(post._id && paidIds.has(post._id)) }));
      }
    }
  } catch { databaseError = true; }
  return <main className="relative min-h-screen bg-transparent text-foreground">
    <MouseSpotlight />
    <Header />
    <div className="mx-auto max-w-4xl px-6 pb-24 pt-32">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft size={16} /> Back to portfolio</Link>
      <div className="mt-12 border-b border-border pb-9"><p className="font-mono text-sm text-primary">~/writing</p><h1 className="mt-3 font-mono text-4xl font-bold md:text-5xl">Notes &amp; <span className="text-gradient">ideas.</span></h1><p className="mt-4 max-w-2xl text-muted-foreground">Thoughts on building software, backend systems, and the things I learn along the way.</p></div>
      {databaseError ? (
        <div className="mt-10 rounded-xl border border-border bg-card p-6">
          <Terminal className="mb-3 text-primary" />
          <p className="font-medium">The blog is temporarily unavailable.</p>
          <p className="mt-2 text-sm text-muted-foreground">Database connection is not configured or could not be reached.</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="mt-10 overflow-hidden rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center sm:px-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-lg shadow-primary/10">
            <BookOpen size={28} />
          </div>
          <p className="font-mono text-xs text-primary">
            ~/writing <span className="text-terminal-green">$</span> ls posts/
          </p>
          <h2 className="mt-3 font-mono text-2xl font-bold text-foreground">
            No posts published yet.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            Nothing is live here right now — technical deep-dives, backend notes, and project write-ups will appear here once published.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-4 py-1.5 font-mono text-xs text-muted-foreground">
              <Sparkles size={13} className="text-primary" />
              <span>status: drafting · stay tuned</span>
            </span>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 font-mono text-xs font-medium text-white transition-colors hover:bg-primary/90"
            >
              <FolderGit2 size={14} />
              <span>Explore Projects</span>
            </Link>
          </div>
        </div>
      ) : (
        <BlogIndexControls posts={posts} initialTag={initialTag} isAdmin={isAdmin} purchasedPostIds={purchasedPostIds} />
      )}
      <p className="mt-14 text-center font-mono text-xs text-muted-foreground">{config.personal.name} · writing from the terminal</p>
    </div>
  </main>;
}
