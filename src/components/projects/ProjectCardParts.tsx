"use client";

import { CheckCircle2, Compass, Hammer, Info, Lock, ShieldAlert, Wrench } from "lucide-react";
import { PROJECT_STATUS_META, type ProjectNotice, type ProjectStatus } from "@/lib/projects/types";

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  if (status === "maintaining") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <Wrench size={11} />
        <span>{PROJECT_STATUS_META[status].shortLabel}</span>
      </span>
    );
  }

  if (status === "building") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-amber-700 dark:text-amber-300">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
        </span>
        <Hammer size={11} />
        <span>{PROJECT_STATUS_META[status].shortLabel}</span>
      </span>
    );
  }

  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-medium text-primary">
        <CheckCircle2 size={12} />
        <span>{PROJECT_STATUS_META[status].shortLabel}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-1 font-mono text-[11px] font-medium text-muted-foreground">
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
          wrap: "border-primary/35 bg-primary/8 text-foreground",
          icon: "text-primary",
          title: "text-primary",
          Icon: Lock,
        }
      : notice.tone === "warning"
        ? {
            wrap: "border-amber-500/35 bg-amber-500/10 text-foreground",
            icon: "text-amber-600 dark:text-amber-400",
            title: "text-amber-700 dark:text-amber-300",
            Icon: ShieldAlert,
          }
        : {
            wrap: "border-sky-500/35 bg-sky-500/10 text-foreground",
            icon: "text-sky-600 dark:text-sky-400",
            title: "text-sky-700 dark:text-sky-300",
            Icon: Info,
          };

  const Icon = palette.Icon;

  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border ${palette.wrap} ${
        compact ? "p-3 text-xs" : "p-3.5 text-xs sm:text-sm"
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
