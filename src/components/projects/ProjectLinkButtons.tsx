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
      "border-primary bg-primary text-white shadow-sm shadow-primary/25 hover:bg-primary/90",
  },
  demo: {
    icon: ExternalLink,
    className:
      "border-primary/50 bg-primary/15 text-primary hover:bg-primary hover:text-white",
  },
  github: {
    icon: Github,
    className:
      "border-border bg-secondary/75 text-foreground hover:border-primary/60 hover:text-primary",
  },
  bot: {
    icon: Bot,
    className:
      "border-[#2AABEE]/45 bg-[#2AABEE]/10 text-[#2AABEE] hover:border-[#2AABEE] hover:bg-[#2AABEE] hover:text-white",
  },
  telegram: {
    icon: Send,
    className:
      "border-[#2AABEE]/45 bg-[#2AABEE]/10 text-[#2AABEE] hover:border-[#2AABEE] hover:bg-[#2AABEE] hover:text-white",
  },
  docs: {
    icon: BookOpen,
    className:
      "border-terminal-green/40 bg-terminal-green/10 text-terminal-green hover:bg-terminal-green hover:text-white",
  },
  package: {
    icon: Package,
    className:
      "border-terminal-yellow/40 bg-terminal-yellow/10 text-terminal-yellow hover:bg-terminal-yellow/20",
  },
  video: {
    icon: Play,
    className:
      "border-accent/45 bg-accent/10 text-accent hover:bg-accent hover:text-white",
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
              className="shrink-0 opacity-80 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-hover/link:opacity-100"
            />
          </a>
        );
      })}
    </div>
  );
}
