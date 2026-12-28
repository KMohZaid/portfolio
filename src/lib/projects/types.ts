export type ProjectStatus = "maintaining" | "building" | "completed" | "upcoming";

export type ProjectSection = "released" | "upcoming";

export type ProjectMediaDevice = "desktop" | "mobile";

export type ProjectLinkType =
  | "github"
  | "live"
  | "demo"
  | "bot"
  | "telegram"
  | "docs"
  | "package"
  | "video"
  | "other";

export type ProjectNoticeTone = "info" | "warning" | "private";

export interface ProjectMediaItem {
  id: string;
  url: string;
  device: ProjectMediaDevice;
  caption?: string;
  alt?: string;
}

export interface ProjectLink {
  type: ProjectLinkType;
  url: string;
  label?: string;
}

export interface ProjectNotice {
  tone: ProjectNoticeTone;
  title?: string;
  text: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  tags: string[];
  status: ProjectStatus;
  featured: boolean;
  sortOrder: number;
  media: ProjectMediaItem[];
  links: ProjectLink[];
  notice?: ProjectNotice | null;
  createdAt: string;
  updatedAt: string;
}

export function getProjectSection(status: ProjectStatus): ProjectSection {
  return status === "upcoming" ? "upcoming" : "released";
}

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; shortLabel: string; section: ProjectSection; rank: number }
> = {
  maintaining: { label: "Maintaining", shortLabel: "Maintaining", section: "released", rank: 1 },
  building: { label: "Actively Building", shortLabel: "Building", section: "released", rank: 2 },
  completed: { label: "Completed", shortLabel: "Completed", section: "released", rank: 3 },
  upcoming: { label: "Upcoming Idea", shortLabel: "Upcoming", section: "upcoming", rank: 4 },
};

export const PROJECT_LINK_TYPE_META: Record<
  ProjectLinkType,
  { label: string; defaultButtonLabel: string }
> = {
  github: { label: "GitHub Repository", defaultButtonLabel: "GitHub" },
  live: { label: "Live Website", defaultButtonLabel: "Live Site" },
  demo: { label: "Live Demo", defaultButtonLabel: "Live Demo" },
  bot: { label: "Telegram Bot", defaultButtonLabel: "Open Bot" },
  telegram: { label: "Telegram Channel / Group", defaultButtonLabel: "Telegram" },
  docs: { label: "Documentation", defaultButtonLabel: "Docs" },
  package: { label: "Package / Registry", defaultButtonLabel: "Package" },
  video: { label: "Video Walkthrough", defaultButtonLabel: "Watch Video" },
  other: { label: "External Link", defaultButtonLabel: "Open Link" },
};
