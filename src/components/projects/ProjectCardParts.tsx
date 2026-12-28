"use client";

import { CheckCircle2, Compass, Hammer, Info, Lock, ShieldAlert, Wrench } from "lucide-react";
import { PROJECT_STATUS_META, type ProjectNotice, type ProjectStatus } from "@/lib/projects/types";

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  if (status === "maintaining") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-terminal-green/35 bg-terminal-green/10 px-2.5 py-1 font-mono text-[11px] font-medium text-terminal-green">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terminal-green opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-terminal-green" />
        </span>
        <Wrench size={11} />
        <span>{PROJECT_STATUS_META[status].shortLabel}</span>
      </span>
    );
  }

  if (status === "building") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-terminal-yellow/35 bg-terminal-yellow/10 px-2.5 py-1 font-mono text-[11px] font-medium text-terminal-yellow">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terminal-yellow opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-terminal-yellow" />
        </span>
        <Hammer size={11} />
        <span>{PROJECT_STATUS_META[status].shortLabel}</span>
      </span>
    );
  }

  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/15 px-2.5 py-1 font-mono text-[11px] font-medium text-primary">
        <CheckCircle2 size={12} />
        <span>{PROJECT_STATUS_META[status].shortLabel}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-2.5 py-1 font-mono text-[11px] font-medium text-muted-foreground">
      <Compass size={12} className="text-primary" />
      <span>{PROJECT_STATUS_META[status].shortLabel}</span>
    </span>
  );
}

export function ProjectNoticeCallout({
  notice,
  compact = false,
}: {
  notice?: ProjectNotice | null;
  compact?: boolean;
}) {
  if (!notice?.text) return null;

  const palette =
    notice.tone === "private"
      ? {
          wrap: "border-primary/30 border-l-primary bg-primary/[0.08]",
          icon: "text-primary",
          title: "text-primary",
          Icon: Lock,
        }
      : notice.tone === "warning"
        ? {
            wrap: "border-terminal-yellow/30 border-l-terminal-yellow bg-terminal-yellow/[0.07]",
            icon: "text-terminal-yellow",
            title: "text-terminal-yellow",
            Icon: ShieldAlert,
          }
        : {
            wrap: "border-terminal-purple/30 border-l-terminal-purple bg-terminal-purple/[0.07]",
            icon: "text-terminal-purple",
            title: "text-terminal-purple",
            Icon: Info,
          };

  const Icon = palette.Icon;

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border border-l-[3px] ${palette.wrap} ${
        compact ? "p-3 text-xs" : "p-4 text-xs sm:text-sm"
      }`}
    >
      <Icon size={compact ? 14 : 16} className={`mt-0.5 shrink-0 ${palette.icon}`} />
      <div className="min-w-0 leading-relaxed">
        {notice.title && (
          <p className={`font-mono text-[11px] font-semibold uppercase tracking-wide ${palette.title}`}>
            {notice.title}
          </p>
        )}
        <p className={`${notice.title ? "mt-1" : ""} text-muted-foreground`}>{notice.text}</p>
      </div>
    </div>
  );
}
