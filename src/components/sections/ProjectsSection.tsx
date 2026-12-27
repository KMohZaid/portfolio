"use client";

import { motion, useInView } from "framer-motion";
import { ArrowRight, FolderGit2 } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { getProjectSection, type ProjectItem } from "@/lib/projects/types";
import { ProjectNoticeCallout, ProjectStatusBadge } from "../projects/ProjectCardParts";
import { ProjectLinkButtons } from "../projects/ProjectLinkButtons";
import { ProjectMediaShowcase } from "../projects/ProjectMediaShowcase";

export function ProjectsSection({ projects }: { projects: ProjectItem[] }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  const released = projects.filter((project) => getProjectSection(project.status) === "released");
  const upcomingCount = projects.filter((project) => getProjectSection(project.status) === "upcoming").length;
  const featured = released.filter((project) => project.featured).slice(0, 4);
  const displayProjects = featured.length > 0 ? featured : released.slice(0, 4);

  return (
    <section id="projects" className="py-24" ref={ref}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.6 }}
        className="mx-auto max-w-6xl px-6"
      >
        {/* Section Header */}
        <div className="mb-12">
          <div className="mb-4 flex items-center gap-4">
            <span className="font-mono text-sm text-primary">03.</span>
            <h2 className="font-mono text-2xl font-bold text-foreground md:text-3xl">
              Featured Projects
            </h2>
            <div className="h-px flex-1 bg-border" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-sm text-muted-foreground">
              <span className="text-terminal-green">$</span> ls ~/projects --featured
            </p>
            <Link
              href="/projects"
              className="group inline-flex items-center gap-1.5 font-mono text-xs text-primary transition-colors hover:underline sm:text-sm"
            >
              <span>View all {released.length} released</span>
              {upcomingCount > 0 && <span className="text-muted-foreground">+ {upcomingCount} upcoming</span>}
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Featured Cards Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {displayProjects.map((project, index) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.45, delay: index * 0.1 }}
              className="card-glow flex flex-col justify-between rounded-2xl border border-border bg-card/85 p-6 backdrop-blur-sm transition-all duration-300"
            >
              <div className="space-y-4">
                {project.media.length > 0 && (
                  <ProjectMediaShowcase projectName={project.name} media={project.media} compact />
                )}

                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <ProjectStatusBadge status={project.status} />
                    <Link
                      href={`/projects#project-${project.slug}`}
                      className="font-mono text-xs text-muted-foreground transition-colors hover:text-primary"
                    >
                      Details →
                    </Link>
                  </div>

                  <h3 className="font-mono text-xl font-bold text-foreground">
                    {project.name}
                  </h3>
                  {project.tagline && (
                    <p className="mt-1 font-mono text-xs text-primary">{project.tagline}</p>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {project.description}
                </p>

                {project.media.length === 0 && project.highlights.length > 0 && (
                  <ul className="space-y-1.5 rounded-xl border border-border/80 bg-background/60 p-3.5 text-xs text-muted-foreground">
                    {project.highlights.slice(0, 2).map((highlight, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono text-terminal-green">▹</span>
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <ProjectNoticeCallout notice={project.notice} compact />
              </div>

              <div className="mt-5 space-y-4 border-t border-border/70 pt-4">
                {project.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.slice(0, 6).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 font-mono text-[11px] text-primary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <ProjectLinkButtons links={project.links} compact />
                  <Link
                    href={`/projects#project-${project.slug}`}
                    className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground transition-colors hover:text-primary"
                  >
                    <span>Read more</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* View More Full List CTA */}
        <div className="mt-10 flex justify-center">
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2.5 rounded-full border border-primary/50 bg-primary/10 px-6 py-3 font-mono text-sm font-medium text-primary transition-all hover:bg-primary hover:text-primary-foreground"
          >
            <FolderGit2 size={17} />
            <span>View Full Projects Showcase ({projects.length})</span>
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
