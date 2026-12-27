"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Compass, Layers, Rocket, Terminal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { getProjectSection, type ProjectItem, type ProjectStatus } from "@/lib/projects/types";
import { ProjectNoticeCallout, ProjectStatusBadge } from "./ProjectCardParts";
import { ProjectLinkButtons } from "./ProjectLinkButtons";
import { ProjectMediaShowcase } from "./ProjectMediaShowcase";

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
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-32">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} /> Back to portfolio
      </Link>

      {/* Hero header */}
      <header className="mt-10 border-b border-border pb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1.5 font-mono text-xs text-muted-foreground">
          <Terminal size={14} className="text-terminal-green" />
          <span>
            ~/projects <span className="text-terminal-green">$</span> ls --group-by=stage
          </span>
        </div>

        <h1 className="mt-4 font-mono text-4xl font-bold tracking-tight md:text-5xl">
          Projects &amp; <span className="text-gradient">Systems.</span>
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
          Telegram bots, zero-backend MTProto web apps, media indexing pipelines, and full-stack developer tools I&apos;ve built, actively maintain, or have queued up next.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-foreground">
            <Rocket size={13} className="text-primary" />
            <span>{releasedProjects.length} Released</span>
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-muted-foreground">
            <Layers size={13} className="text-emerald-500" />
            <span>
              {filterCounts.maintaining + filterCounts.building} Actively Maintained / Building
            </span>
          </span>
          {upcomingProjects.length > 0 && (
            <a
              href="#upcoming"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Compass size={13} className="text-primary" />
              <span>{upcomingProjects.length} Upcoming Ideas</span>
            </a>
          )}
        </div>
      </header>

      {/* SECTION 1: RELEASED */}
      <section aria-labelledby="released-heading" className="mt-14 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Rocket size={17} className="shrink-0 text-primary" />
            <h2
              id="released-heading"
              className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground"
            >
              Released · Shipped &amp; Ongoing
            </h2>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div
            role="group"
            aria-label="Filter released projects by status"
            className="flex flex-wrap items-center gap-1.5 rounded-full border border-border bg-card/80 p-1"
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
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 text-[10px] ${
                      active ? "bg-black/20 text-primary-foreground" : "bg-muted text-foreground"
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
          Projects already shipped or actively in use — clearly tagged by whether they are continuously maintained, actively expanding with new features, or completed.
        </p>

        {visibleReleased.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center font-mono text-sm text-muted-foreground">
            No projects match this filter yet.
          </div>
        ) : (
          <div className="space-y-8">
            {visibleReleased.map((project, index) => {
              const hasMedia = project.media.length > 0;
              const onlyMobile =
                hasMedia && project.media.every((item) => item.device === "mobile");

              return (
                <motion.article
                  key={project.id}
                  id={`project-${project.slug}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.07, 0.35) }}
                  className="scroll-mt-28 overflow-hidden rounded-2xl border border-border/90 bg-card/85 p-6 shadow-sm backdrop-blur-md transition-colors hover:border-primary/40 md:p-8"
                >
                  {hasMedia ? (
                    <div
                      className={`grid grid-cols-1 gap-8 lg:items-start ${
                        onlyMobile
                          ? "lg:grid-cols-[minmax(0,1.25fr)_minmax(240px,0.75fr)]"
                          : "lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1.05fr)]"
                      }`}
                    >
                      {/* Left: Details & highlights */}
                      <div className="min-w-0 space-y-5">
                        <div>
                          <div className="mb-2.5 flex flex-wrap items-center gap-2">
                            <ProjectStatusBadge status={project.status as ProjectStatus} />
                            <span className="font-mono text-xs text-muted-foreground">
                              /{project.slug}
                            </span>
                          </div>
                          <h3 className="font-mono text-2xl font-bold text-foreground md:text-3xl">
                            {project.name}
                          </h3>
                          {project.tagline && (
                            <p className="mt-1.5 font-mono text-xs text-primary sm:text-sm">
                              {project.tagline}
                            </p>
                          )}
                        </div>

                        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                          {project.description}
                        </p>

                        {project.highlights.length > 0 && (
                          <div className="rounded-xl border border-border/80 bg-background/60 p-4">
                            <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                              What was built
                            </p>
                            <ul className="space-y-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                              {project.highlights.map((item, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="mt-0.5 shrink-0 font-mono text-primary">▹</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <ProjectNoticeCallout notice={project.notice} />

                        {project.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {project.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 font-mono text-xs text-primary"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {project.links.length > 0 && (
                          <div className="pt-1">
                            <ProjectLinkButtons links={project.links} />
                          </div>
                        )}
                      </div>

                      {/* Right: Interactive Media Showcase */}
                      <div className="min-w-0">
                        <ProjectMediaShowcase projectName={project.name} media={project.media} />
                      </div>
                    </div>
                  ) : (
                    /* Released project without screenshots yet — balanced 2-column engineering showcase */
                    <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
                      <div className="min-w-0 space-y-5">
                        <div>
                          <div className="mb-2.5 flex flex-wrap items-center gap-2">
                            <ProjectStatusBadge status={project.status as ProjectStatus} />
                            <span className="font-mono text-xs text-muted-foreground">
                              /{project.slug}
                            </span>
                          </div>
                          <h3 className="font-mono text-2xl font-bold text-foreground md:text-3xl">
                            {project.name}
                          </h3>
                          {project.tagline && (
                            <p className="mt-1.5 font-mono text-xs text-primary sm:text-sm">
                              {project.tagline}
                            </p>
                          )}
                        </div>

                        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                          {project.description}
                        </p>

                        <ProjectNoticeCallout notice={project.notice} />

                        {project.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {project.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 font-mono text-xs text-primary"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {project.links.length > 0 && (
                          <div className="pt-1">
                            <ProjectLinkButtons links={project.links} />
                          </div>
                        )}
                      </div>

                      {project.highlights.length > 0 && (
                        <div className="terminal-window shadow-sm">
                          <div className="terminal-header">
                            <span className="terminal-dot bg-terminal-red" />
                            <span className="terminal-dot bg-terminal-yellow" />
                            <span className="terminal-dot bg-terminal-green" />
                            <span className="ml-2 truncate font-mono text-xs text-muted-foreground">
                              {project.slug}/architecture.md
                            </span>
                          </div>
                          <div className="p-5">
                            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                              What was built
                            </p>
                            <ul className="space-y-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                              {project.highlights.map((item, i) => (
                                <li key={i} className="flex items-start gap-2.5">
                                  <span className="mt-0.5 shrink-0 font-mono text-terminal-green">▹</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: UPCOMING */}
      {upcomingProjects.length > 0 && (
        <section id="upcoming" aria-labelledby="upcoming-heading" className="mt-20 scroll-mt-28 space-y-6">
          <div className="flex items-center gap-3">
            <Compass size={17} className="shrink-0 text-primary" />
            <h2
              id="upcoming-heading"
              className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground"
            >
              Upcoming · Planned Ideas
            </h2>
            <div className="h-px flex-1 bg-border" />
          </div>

          <p className="max-w-2xl text-sm text-muted-foreground">
            Ideas, backend experiments, and developer utilities currently on the roadmap.
          </p>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingProjects.map((project, index) => (
              <motion.article
                key={project.id}
                id={`project-${project.slug}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                className="flex flex-col justify-between rounded-2xl border border-dashed border-border bg-card/70 p-6 backdrop-blur-sm transition-colors hover:border-primary/45"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <ProjectStatusBadge status="upcoming" />
                    <span className="font-mono text-[11px] text-muted-foreground">roadmap</span>
                  </div>

                  <div>
                    <h3 className="font-mono text-lg font-semibold text-foreground">
                      {project.name}
                    </h3>
                    {project.tagline && (
                      <p className="mt-1 font-mono text-xs text-primary/90">{project.tagline}</p>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>

                  {project.highlights.length > 0 && (
                    <ul className="space-y-1.5 pt-1 text-xs text-muted-foreground">
                      {project.highlights.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono text-primary">▹</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {project.media.length > 0 && (
                    <div className="pt-2">
                      <ProjectMediaShowcase projectName={project.name} media={project.media} compact />
                    </div>
                  )}

                  <ProjectNoticeCallout notice={project.notice} compact />
                </div>

                <div className="mt-5 space-y-3 border-t border-border/70 pt-4">
                  {project.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-border bg-background/80 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  {project.links.length > 0 && <ProjectLinkButtons links={project.links} compact />}
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
