"use client";

import { Icon } from "@iconify/react";
import { Bot, Code2, Database, Layers, ShieldCheck, Smartphone, Terminal } from "lucide-react";
import type { ComponentType, CSSProperties } from "react";

interface TagIconSpec {
  iconify?: string;
  darkInvert?: boolean;
  color?: string;
  accent?: boolean;
  tooltip?: string;
  fallback?: ComponentType<{ size?: number | string; className?: string; style?: CSSProperties }>;
}

const EXACT_TAG_ICONS: Record<string, TagIconSpec> = {
  // Languages
  python: { iconify: "logos:python" },
  typescript: { iconify: "logos:typescript-icon" },
  javascript: { iconify: "logos:javascript" },
  go: { iconify: "logos:go" },
  golang: { iconify: "logos:go" },
  rust: { iconify: "logos:rust", darkInvert: true },
  java: { iconify: "logos:java" },
  kotlin: { iconify: "logos:kotlin-icon" },
  "c++": { iconify: "logos:c-plusplus" },
  cpp: { iconify: "logos:c-plusplus" },
  c: { iconify: "logos:c" },
  php: { iconify: "logos:php" },
  bash: { iconify: "logos:bash-icon" },
  shell: { iconify: "logos:bash-icon" },
  html: { iconify: "logos:html-5" },
  css: { iconify: "logos:css-3" },
  sql: { iconify: "mdi:database", color: "#38bdf8" },

  // Web Frameworks & UI Libraries
  react: { iconify: "logos:react" },
  "react 19": { iconify: "logos:react" },
  "react native": { iconify: "logos:react" },
  "next.js": { iconify: "logos:nextjs-icon", darkInvert: true },
  nextjs: { iconify: "logos:nextjs-icon", darkInvert: true },
  vite: { iconify: "logos:vitejs" },
  "tailwind css": { iconify: "logos:tailwindcss-icon" },
  tailwindcss: { iconify: "logos:tailwindcss-icon" },
  tailwind: { iconify: "logos:tailwindcss-icon" },
  "framer motion": { iconify: "logos:framer", darkInvert: true },
  vue: { iconify: "logos:vue" },
  "vue.js": { iconify: "logos:vue" },
  svelte: { iconify: "logos:svelte-icon" },
  "node.js": { iconify: "logos:nodejs-icon" },
  nodejs: { iconify: "logos:nodejs-icon" },
  express: { iconify: "simple-icons:express", darkInvert: true },
  fastapi: { iconify: "logos:fastapi-icon" },
  flask: { iconify: "logos:flask", darkInvert: true },
  pwa: { iconify: "simple-icons:pwa", color: "#a855f7" },
  wasm: { iconify: "logos:webassembly" },
  webassembly: { iconify: "logos:webassembly" },
  vidstack: { iconify: "mdi:play-box-multiple", color: "#c084fc" },
  recharts: { iconify: "mdi:chart-areaspline", color: "#38bdf8" },

  // Telegram & Bots
  telegram: { iconify: "logos:telegram" },
  "telegram bot": { iconify: "logos:telegram" },
  "telegram bots": { iconify: "logos:telegram" },
  "telegram mini app": { iconify: "mdi:cellphone-message", color: "#2AABEE" },
  kurigram: { iconify: "logos:telegram" },
  pyrogram: { iconify: "logos:telegram" },
  aiogram: { iconify: "logos:telegram" },
  mtproto: { iconify: "logos:telegram" },
  "@mtcute/web": { iconify: "logos:telegram" },
  mtcute: { iconify: "logos:telegram" },

  // Databases & ORMs
  postgresql: { iconify: "logos:postgresql" },
  postgres: { iconify: "logos:postgresql" },
  asyncpg: { iconify: "mdi:database-clock", color: "#38bdf8" },
  sqlalchemy: { iconify: "simple-icons:sqlalchemy", color: "#f87171" },
  alembic: { iconify: "mdi:database-cog", color: "#fbbf24" },
  mongodb: { iconify: "logos:mongodb-icon" },
  redis: { iconify: "logos:redis" },
  sqlite: { iconify: "logos:sqlite" },
  prisma: { iconify: "logos:prisma", darkInvert: true },
  supabase: { iconify: "logos:supabase-icon" },
  firebase: { iconify: "logos:firebase" },
  elasticsearch: { iconify: "logos:elasticsearch" },

  // Python / Graphics / Browser Automation / Media
  playwright: { iconify: "logos:playwright" },
  pycairo: { iconify: "mdi:vector-curve", color: "#f472b6" },
  pillow: { iconify: "mdi:image-edit-outline", color: "#a78bfa" },
  aiohttp: { iconify: "mdi:lan-connect", color: "#60a5fa" },
  "python-chess": { iconify: "mdi:chess-knight", color: "#e2e8f0" },
  ffmpeg: { iconify: "logos:ffmpeg-icon" },

  // Auth, Payments, APIs & Messaging
  "better auth": { fallback: ShieldCheck, color: "#4ade80" },
  oauth: { fallback: ShieldCheck, color: "#60a5fa" },
  razorpay: { iconify: "simple-icons:razorpay", color: "#38bdf8" },
  stripe: { iconify: "logos:stripe" },
  grpc: { iconify: "simple-icons:grpc", color: "#2dd4bf" },
  graphql: { iconify: "logos:graphql" },
  "rest api": { iconify: "mdi:api", color: "#818cf8" },
  websocket: { iconify: "mdi:transit-connection-variant", color: "#34d399" },
  kafka: { iconify: "logos:kafka-icon", darkInvert: true },

  // DevOps & Infrastructure
  docker: { iconify: "logos:docker-icon" },
  kubernetes: { iconify: "logos:kubernetes" },
  linux: { iconify: "logos:linux-tux" },
  nginx: { iconify: "logos:nginx" },
  git: { iconify: "logos:git-icon" },
  github: { iconify: "mdi:github" },
  aws: { iconify: "logos:aws" },
  cloudflare: { iconify: "logos:cloudflare-icon" },
  vercel: { iconify: "logos:vercel-icon", darkInvert: true },
  grafana: { iconify: "logos:grafana" },
  android: { iconify: "logos:android-icon" },

  // AI-Assisted Workflow
  "ai agent": {
    fallback: Bot,
    color: "#c084fc",
    accent: true,
    tooltip: "AI agents used as a coding assistant to speed up workflow while keeping architecture and direction hands-on",
  },
  "ai agents": {
    fallback: Bot,
    color: "#c084fc",
    accent: true,
    tooltip: "AI agents used as a coding assistant to speed up workflow while keeping architecture and direction hands-on",
  },
  "ai-assisted": {
    fallback: Bot,
    color: "#c084fc",
    accent: true,
    tooltip: "AI agents used as a coding assistant to speed up workflow while keeping architecture and direction hands-on",
  },
};

function resolveTagIcon(tag: string): TagIconSpec {
  const key = tag.trim().toLowerCase();
  if (EXACT_TAG_ICONS[key]) return EXACT_TAG_ICONS[key];
  if (key.includes("ai agent") || key.includes("ai-assisted")) {
    return {
      fallback: Bot,
      color: "#c084fc",
      accent: true,
      tooltip: "AI agents used as a coding assistant to speed up workflow while keeping architecture and direction hands-on",
    };
  }
  if (key.includes("mini app")) return { fallback: Smartphone, color: "#2AABEE" };
  if (key.includes("telegram") || key.includes("mtcute") || key.includes("mtproto")) {
    return { iconify: "logos:telegram" };
  }
  if (key.includes("react")) return { iconify: "logos:react" };
  if (key.includes("next")) return { iconify: "logos:nextjs-icon", darkInvert: true };
  if (key.includes("python")) return { iconify: "logos:python" };
  if (key.includes("postgres") || key.includes("sql")) return { fallback: Database, color: "#38bdf8" };
  if (key.includes("docker")) return { iconify: "logos:docker-icon" };
  if (key.includes("cli") || key.includes("terminal") || key.includes("bash")) {
    return { fallback: Terminal, color: "#4ade80" };
  }
  if (key.includes("auth") || key.includes("security")) {
    return { fallback: ShieldCheck, color: "#4ade80" };
  }
  if (key.includes("api") || key.includes("stack")) {
    return { fallback: Layers, color: "#c084fc" };
  }
  return { fallback: Code2, color: "#c084fc" };
}

export function SkillTag({
  tag,
  compact = false,
}: {
  tag: string;
  compact?: boolean;
}) {
  const spec = resolveTagIcon(tag);
  const iconSize = compact ? 13 : 15;

  return (
    <span
      title={spec.tooltip}
      className={`inline-flex items-center gap-1.5 rounded-lg border font-mono text-foreground/90 transition-colors ${
        spec.accent
          ? "border-primary/40 bg-primary/10 text-foreground hover:border-primary/70"
          : "border-border bg-secondary/50 hover:border-primary/50"
      } ${compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"}`}
    >
      {spec.iconify ? (
        <Icon
          icon={spec.iconify}
          width={iconSize}
          height={iconSize}
          className={`shrink-0 ${spec.darkInvert ? "skill-icon skill-icon-invert" : "skill-icon"}`}
          style={spec.color ? { color: spec.color } : undefined}
        />
      ) : spec.fallback ? (
        <spec.fallback
          size={iconSize}
          className="shrink-0"
          style={spec.color ? { color: spec.color } : undefined}
        />
      ) : null}
      <span>{tag}</span>
    </span>
  );
}

export function ProjectSkillTags({
  tags,
  compact = false,
  limit,
}: {
  tags: string[];
  compact?: boolean;
  limit?: number;
}) {
  if (!tags.length) return null;
  const shown = typeof limit === "number" ? tags.slice(0, limit) : tags;
  const remaining = typeof limit === "number" ? Math.max(0, tags.length - shown.length) : 0;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {shown.map((tag) => (
        <SkillTag key={tag} tag={tag} compact={compact} />
      ))}
      {remaining > 0 && (
        <span className="rounded-lg border border-border bg-secondary/35 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
          +{remaining}
        </span>
      )}
    </div>
  );
}
