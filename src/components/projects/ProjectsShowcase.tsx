"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Bot, Compass, Flame, FolderGit2, GitPullRequest, Layers, Sparkles, Terminal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { getProjectSection, type ProjectItem, type ProjectStatus } from "@/lib/projects/types";
import { ProjectNoticeCallout, ProjectStatusBadge } from "./ProjectCardParts";
import { ProjectLinkButtons } from "./ProjectLinkButtons";
import { ProjectMediaShowcase } from "./ProjectMediaShowcase";
import { ProjectSkillTags } from "./ProjectSkillTags";

type ReleasedFilter = "all" | "maintaining" | "building" | "completed";

export function ProjectsShowcase({ projects }: { projects: ProjectItem[] }) {
  const [releasedFilter, setReleasedFilter] = useState<ReleasedFilter>("all");

  const releasedProjects = useMemo(
    () => projects.filter((project) => getProjectSection(project.status) === "released"),
    [projects],
  );
  const upcomingProjects = useMemo(
    () => projects.filter((project) => getProjectSection(project.status) === "upcoming"),
    [projects],
  );

  const visibleReleased = useMemo(() => {
    if (releasedFilter === "all") return releasedProjects;
    return releasedProjects.filter((project) => project.status === releasedFilter);
  }, [releasedProjects, releasedFilter]);

  const filterCounts: Record<ReleasedFilter, number> = {
    all: releasedProjects.length,
    maintaining: releasedProjects.filter((p) => p.status === "maintaining").length,
    building: releasedProjects.filter((p) => p.status === "building").length,
    completed: releasedProjects.filter((p) => p.status === "completed").length,
  };

  return (
    <div className="mx-auto max-w-5xl px-6 pb-24 pt-32">
      <Link
        href="/"
        className="inline-flex items-center gap-2 font-mono text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} /> Back to portfolio
      </Link>

      {/* Hero header */}
      <header className="mt-10 border-b border-border pb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 font-mono text-xs text-muted-foreground">
          <Terminal size={14} className="text-terminal-green" />
          <span>
            ~/projects <span className="text-terminal-green">$</span> ls --group-by=stage
          </span>
        </div>

        <h1 className="mt-5 font-mono text-4xl font-bold tracking-tight md:text-5xl">
          <span className="text-muted-foreground">&gt;</span> Projects &amp;{" "}
          <span className="text-gradient">Systems.</span>
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
          Telegram bots, zero-backend MTProto web apps, media indexing pipelines, and full-stack developer tools I&apos;ve built, actively maintain, or have queued up next.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-foreground">
            <FolderGit2 size={13} className="text-primary" />
            <span>{releasedProjects.length} Projects</span>
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-muted-foreground">
            <Layers size={13} className="text-terminal-green" />
            <span>
              {filterCounts.maintaining + filterCounts.building} Actively Maintained / Building
            </span>
          </span>
          <a
            href="#upcoming"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <Compass size={13} className="text-primary" />
            <span>Upcoming</span>
          </a>
        </div>

        {/* Context notes: Creations vs. Contributions & Engineering / AI Workflow */}
        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-terminal-green/30 bg-gradient-to-r from-terminal-green/[0.08] via-card to-primary/[0.06] p-4 sm:p-5">
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-terminal-green/30 bg-terminal-green/15 text-terminal-green">
                <GitPullRequest size={18} />
              </div>
              <div className="min-w-0 space-y-1.5">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-terminal-green">
                  <Sparkles size={12} />
                  <span>Creations &amp; Contributions</span>
                </p>
                <p className="font-mono text-sm font-semibold text-foreground sm:text-base">
                  &ldquo;Projects are my creations, while Contributions are my support.&rdquo;
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Everything listed here is something I designed and built myself. Stay tuned for a dedicated showcase highlighting meaningful open-source contributions I&apos;ve made to projects worth sharing.
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-primary/30 bg-gradient-to-r from-primary/[0.08] via-card to-terminal-cyan/[0.06] p-4 sm:p-5">
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/15 text-primary">
                <Bot size={18} />
              </div>
              <div className="min-w-0 space-y-1.5">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                  <Sparkles size={12} />
                  <span>Workflow &amp; AI Assistance</span>
                </p>
                <p className="font-mono text-sm font-semibold text-foreground sm:text-base">
                  Hand-built foundations, accelerated with AI agents.
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Most of these started out built solely by me from scratch. As my college schedule got busier, I integrated AI agents into my workflow as a coding assistant to speed up iteration, UI polish, and maintenance — steered by my own architecture rather than blind vibe coding.
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* SECTION 1: RELEASED */}
      <section aria-labelledby="released-heading" className="mt-14 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="font-mono text-sm text-primary">01.</span>
            <h2
              id="released-heading"
              className="font-mono text-xl font-bold text-foreground sm:text-2xl"
            >
              Released
            </h2>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div
            role="group"
            aria-label="Filter released projects by status"
            className="flex flex-wrap items-center gap-1.5 rounded-full border border-border bg-card p-1"
          >
            {(
              [
                { id: "all", label: "All" },
                { id: "maintaining", label: "Maintaining" },
                { id: "building", label: "Building" },
                { id: "completed", label: "Completed" },
              ] as Array<{ id: ReleasedFilter; label: string }>
            ).map((tab) => {
              if (tab.id !== "all" && filterCounts[tab.id] === 0) return null;
              const active = releasedFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setReleasedFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs transition-colors ${
                    active
                      ? "bg-primary text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 text-[10px] ${
                      active ? "bg-white/20 text-white" : "bg-secondary text-foreground"
                    }`}
                  >
                    {filterCounts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="max-w-2xl text-sm text-muted-foreground">
          Completed or ongoing work already out in public — tagged clearly by whether each project is continuously maintained, actively building new features, or completed.
        </p>

        {visibleReleased.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center font-mono text-sm text-muted-foreground">
            No projects match this filter yet.
          </div>
        ) : (
          <div className="space-y-10">
            {visibleReleased.map((project, index) => {
              const hasMedia = project.media.length > 0;

              return (
                <motion.article
                  key={project.id}
                  id={`project-${project.slug}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.07, 0.35) }}
                  className="card-glow scroll-mt-28 overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300"
                >
                  {/* TOP MEDIA SHOWCASE (when project has screenshots) */}
                  {hasMedia && (
                    <div className="border-b border-border bg-secondary/25 p-5 sm:p-7">
                      <ProjectMediaShowcase
                        projectName={project.name}
                        media={project.media}
                        hero
                      />
                    </div>
                  )}

                  {/* CONTENT BODY */}
                  <div className="space-y-6 p-6 sm:p-8">
                    {/* Title + Status + Tagline */}
                    <div>
                      <div className="mb-3 flex flex-wrap items-center gap-2.5">
                        <ProjectStatusBadge status={project.status as ProjectStatus} />
                        <span className="font-mono text-xs text-muted-foreground">
                          ~/projects/{project.slug}
                        </span>
                      </div>
                      <h3 className="font-mono text-2xl font-bold text-foreground sm:text-3xl">
                        {project.name}
                      </h3>
                      {project.tagline && (
                        <p className="mt-1.5 font-mono text-xs text-primary sm:text-sm">
                          {project.tagline}
                        </p>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {project.description}
                    </p>

                    {/* Terminal-framed "What was built" highlights */}
                    {project.highlights.length > 0 && (
                      <div className="terminal-window">
                        <div className="terminal-header">
                          <span className="terminal-dot bg-terminal-red" />
                          <span className="terminal-dot bg-terminal-yellow" />
                          <span className="terminal-dot bg-terminal-green" />
                          <span className="ml-2 truncate font-mono text-xs text-muted-foreground">
                            {project.slug}/what-was-built.md
                          </span>
                        </div>
                        <div className="p-4 sm:p-5">
                          <ul className="space-y-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                            {project.highlights.map((item, i) => (
                              <li key={i} className="flex items-start gap-2.5">
                                <span className="mt-0.5 shrink-0 font-mono text-terminal-green">
                                  ▹
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Optional Notice Callout */}
                    <ProjectNoticeCallout notice={project.notice} />

                    {/* Tech / Skills tags with icons */}
                    {project.tags.length > 0 && (
                      <div className="space-y-2">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                          Stack &amp; technologies
                        </p>
                        <ProjectSkillTags tags={project.tags} />
                      </div>
                    )}

                    {/* Typed Action Links */}
                    {project.links.length > 0 && (
                      <div className="border-t border-border pt-5">
                        <ProjectLinkButtons links={project.links} />
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: UPCOMING */}
      <section
        id="upcoming"
        aria-labelledby="upcoming-heading"
        className="mt-20 scroll-mt-28 space-y-6"
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm text-primary">02.</span>
          <h2
            id="upcoming-heading"
            className="font-mono text-xl font-bold text-foreground sm:text-2xl"
          >
            Upcoming
          </h2>
          <div className="h-px flex-1 bg-border" />
        </div>

        <p className="max-w-2xl font-mono text-xs text-muted-foreground sm:text-sm">
          <span className="text-terminal-green">$</span> cat roadmap.json — planned ideas, backend experiments, and tools on the drawing board.
        </p>

        {upcomingProjects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center sm:px-10"
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-lg shadow-primary/10">
              <Flame size={30} />
            </div>
            <h3 className="font-mono text-xl font-bold text-foreground sm:text-2xl">
              Nothing locked in yet — plenty cooking in mind.
            </h3>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              Nothing is formally planned on the roadmap right now, but plenty of new tools, bots, and systems ideas are brewing behind the scenes. Check back soon!
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-4 py-1.5 font-mono text-xs text-muted-foreground">
              <Sparkles size={13} className="text-primary" />
              <span>status: ideating · stay tuned</span>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingProjects.map((project, index) => (
              <motion.article
                key={project.id}
                id={`project-${project.slug}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-dashed border-border bg-card transition-colors hover:border-primary/50"
              >
                {project.media.length > 0 && (
                  <div className="border-b border-border bg-secondary/25 p-4">
                    <ProjectMediaShowcase projectName={project.name} media={project.media} compact />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <ProjectStatusBadge status="upcoming" />
                      <span className="font-mono text-[11px] text-muted-foreground">planned</span>
                    </div>

                    <div>
                      <h3 className="font-mono text-lg font-bold text-foreground">
                        {project.name}
                      </h3>
                      {project.tagline && (
                        <p className="mt-1 font-mono text-xs text-primary">{project.tagline}</p>
                      )}
                    </div>

                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {project.description}
                    </p>

                    {project.highlights.length > 0 && (
                      <ul className="space-y-1.5 pt-1 text-xs text-muted-foreground">
                        {project.highlights.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-mono text-terminal-green">▹</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <ProjectNoticeCallout notice={project.notice} compact />
                  </div>

                  <div className="mt-5 space-y-3 border-t border-border pt-4">
                    <ProjectSkillTags tags={project.tags} compact />
                    {project.links.length > 0 && <ProjectLinkButtons links={project.links} compact />}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
