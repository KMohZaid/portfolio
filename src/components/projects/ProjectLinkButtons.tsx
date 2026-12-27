"use client";

import {
  ArrowUpRight,
  BookOpen,
  Bot,
  ExternalLink,
  Github,
  Globe,
  Link2,
  Package,
  Play,
  Send,
} from "lucide-react";
import { PROJECT_LINK_TYPE_META, type ProjectLink, type ProjectLinkType } from "@/lib/projects/types";

const linkStyles: Record<
  ProjectLinkType,
  { icon: typeof Github; className: string }
> = {
  live: {
    icon: Globe,
    className:
      "border-primary/60 bg-primary text-primary-foreground shadow-sm shadow-primary/20 hover:bg-primary/90",
  },
  demo: {
    icon: ExternalLink,
    className:
      "border-primary/50 bg-primary/15 text-primary hover:bg-primary hover:text-primary-foreground",
  },
  github: {
    icon: Github,
    className:
      "border-border bg-secondary/80 text-foreground hover:border-foreground/40 hover:bg-secondary",
  },
  bot: {
    icon: Bot,
    className:
      "border-sky-500/40 bg-sky-500/15 text-sky-600 hover:border-sky-500 hover:bg-sky-500 hover:text-white dark:text-sky-300 dark:hover:text-slate-950",
  },
  telegram: {
    icon: Send,
    className:
      "border-sky-500/40 bg-sky-500/10 text-sky-600 hover:border-sky-500 hover:bg-sky-500 hover:text-white dark:text-sky-300 dark:hover:text-slate-950",
  },
  docs: {
    icon: BookOpen,
    className:
      "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 hover:border-emerald-500 hover:bg-emerald-500/20 dark:text-emerald-300",
  },
  package: {
    icon: Package,
    className:
      "border-amber-500/35 bg-amber-500/10 text-amber-700 hover:border-amber-500 hover:bg-amber-500/20 dark:text-amber-300",
  },
  video: {
    icon: Play,
    className:
      "border-rose-500/35 bg-rose-500/10 text-rose-700 hover:border-rose-500 hover:bg-rose-500/20 dark:text-rose-300",
  },
  other: {
    icon: Link2,
    className:
      "border-border bg-card text-muted-foreground hover:border-primary/60 hover:text-primary",
  },
};

export function ProjectLinkButtons({
  links,
  compact = false,
}: {
  links: ProjectLink[];
  compact?: boolean;
}) {
  if (!links.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {links.map((link, index) => {
        const style = linkStyles[link.type] ?? linkStyles.other;
        const Icon = style.icon;
        const label = link.label?.trim() || PROJECT_LINK_TYPE_META[link.type]?.defaultButtonLabel || "Open";

        return (
          <a
            key={`${link.type}-${link.url}-${index}`}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`group/link inline-flex items-center gap-2 rounded-full border font-mono font-medium transition-all duration-200 ${
              compact ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-xs sm:text-sm"
            } ${style.className}`}
          >
            <Icon size={compact ? 13 : 15} className="shrink-0" />
            <span>{label}</span>
            <ArrowUpRight
              size={compact ? 12 : 14}
              className="shrink-0 opacity-70 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-hover/link:opacity-100"
            />
          </a>
        );
      })}
    </div>
  );
}
