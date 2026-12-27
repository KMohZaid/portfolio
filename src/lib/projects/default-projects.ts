import type { ProjectItem } from "./types";

const timestamp = "2026-12-27T00:00:00.000Z";

export const defaultProjects: ProjectItem[] = [
  {
    id: "seed-fam-tree-game",
    slug: "fam-tree-game",
    name: "Fam-Tree-Game",
    tagline: "Multiplayer Social, Family Graph & Economy RPG Bot for Telegram Groups",
    description:
      "A revival and deep re-engineering of the classic Telegram Family Tree game bot. Players build sprawling interactive family trees, marry, adopt, form gangs, run factories, farm crops, fish, craft Little Alchemy-style recipes, and climb skill-scaled job ladders together directly inside Telegram group chats.",
    highlights: [
      "Migrated the entire bot runtime from aiogram (Bot API) to Kurigram (MTProto) with an async SQLAlchemy + asyncpg + PostgreSQL + Alembic persistence layer and wedged-session auto-recovery watchdog.",
      "Replaced initial PyVis graph prototypes with custom server-side Pillow, PyCairo, and Playwright image pipelines for fine-grained family tree and friend-circle visualization.",
      "Engineered a rich multiplayer RPG & economy suite: jobs with quadratic XP curves and √level-scaled daily action limits, gardening/fertilize timers, fishing & aquariums, Little Alchemy crafting, factories, funerals, lotteries, combat, and global leaderboards.",
      "Built parameterized multi-window suspicious-activity detection and anti-abuse monitoring to keep gameplay fair across active groups.",
    ],
    tags: ["Python", "Kurigram", "PostgreSQL", "SQLAlchemy", "Playwright", "PyCairo", "Docker"],
    status: "maintaining",
    featured: true,
    sortOrder: 10,
    media: [],
    links: [
      {
        type: "github",
        url: "https://github.com/KMohZaid/Fam-Tree-Game",
        label: "GitHub (Old Code)",
      },
    ],
    notice: {
      tone: "warning",
      title: "Open Source · Public Repo Contains Older Code",
      text: "This codebase is open source, however the public repository is not the latest code — the production bot includes anti-bot and anti-abuse measures that could be misused if shared openly.",
    },
    createdAt: timestamp,
    updatedAt: timestamp,
  },
  {
    id: "seed-anya-games-bot",
    slug: "anya-games-bot",
    name: "AnyaGamesBot",
    tagline: "Scalable Multi-Game Tabletop, Card & Party Bot for Telegram Groups",
    description:
      "A modular multiplayer game engine for Telegram groups and DMs hosting classic tabletop, strategy, and party games in one unified bot. Designed around a clean single-active-DM-menu UX so hands stay private while group state updates in real time.",
    highlights: [
      "Hosts 10+ playable games across one pluggable BaseGame architecture: 6 Takes (Cow Game), Love Letter, UNO, Chess (python-chess), Connect 4, Carrom, Scopa, Chameleon, Word Grid, Spooky Party, and inline party prompts (Paranoia, Would You Rather, Truth or Dare).",
      "Engineered an async turn-orchestration engine with pause/resume mid-turn decisions, auto-deleting stale DM menus so each player only sees one active control panel, and automatic inactivity cleanup.",
      "Built a companion Telegram Mini App web experience for real-time interactive drawing sessions alongside the Kurigram MTProto bot.",
      "Backed by asyncpg + PostgreSQL for persistent player statistics, win histories, and per-game leaderboards, packaged cleanly with Docker.",
    ],
    tags: ["Python", "Kurigram", "PostgreSQL", "asyncpg", "Pillow", "Telegram Mini App", "Docker"],
    status: "maintaining",
    featured: true,
    sortOrder: 20,
    media: [],
    links: [
      {
        type: "bot",
        url: "https://t.me/AnyaGamesBot",
        label: "Open @AnyaGamesBot",
      },
    ],
    notice: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  },
  {
    id: "seed-chikamedia",
    slug: "chikamedia",
    name: "ChikaMedia (MediaSearchBot)",
    tagline: "Multi-Bot Telegram Archive Indexer, OTT-Style Catalog & Streaming Portal",
    description:
      "A large-scale media indexing engine and OTT-style web portal that organizes millions of Telegram archive files across hundreds of channels into a fast searchable catalog with instant metadata inspection, multi-bot file delivery, and range-based streaming.",
    highlights: [
      "Built a multi-worker Python MTProto indexing pipeline (Kurigram, asyncpg, PostgreSQL, aiohttp) supporting live channel monitoring and durable checkpointed historical backfills across 6M+ indexed files and multi-petabyte archives.",
      "Implemented hybrid BM25 + RapidFuzz search and automated GuessIt metadata parsing to extract resolution, video codecs (H.264/HEVC), multi-language audio tracks, and subtitles into filterable badges.",
      "Created a Next.js + React + Tailwind CSS + Vidstack web portal featuring an OTT-style Browse experience aggregating TMDB, TVMaze, MAL anime, and local IMDb catalogs alongside file inspection pages.",
      "Engineered multi-bot file-ID replication & repair workers, HTTP Range MTProto streaming, and a Stremio addon surface.",
    ],
    tags: ["Python", "Next.js", "TypeScript", "PostgreSQL", "Kurigram", "Vidstack", "Docker"],
    status: "building",
    featured: true,
    sortOrder: 30,
    media: [
      {
        id: "chikamedia-home",
        url: "/images/projects/chikamedia-home.webp",
        device: "desktop",
        caption: "Home & Live Archive Metrics",
        alt: "ChikaMedia home screen showing search hero and live archive statistics across 6.3M+ indexed files",
      },
      {
        id: "chikamedia-catalog",
        url: "/images/projects/chikamedia-catalog.webp",
        device: "desktop",
        caption: "OTT-Style Catalog Browse",
        alt: "ChikaMedia OTT-style catalog browsing movies and series with indexed match indicators",
      },
      {
        id: "chikamedia-file",
        url: "/images/projects/chikamedia-file.webp",
        device: "desktop",
        caption: "Media File Inspector & Player",
        alt: "ChikaMedia file detail page displaying codec, audio, subtitle tags, and inline media player",
      },
    ],
    links: [],
    notice: {
      tone: "private",
      title: "Closed Source · Educational Purpose Only",
      text: "This project is not openly shared with anyone and has no public repository or live demo, as it was built purely for educational and systems-engineering purposes.",
    },
    createdAt: timestamp,
    updatedAt: timestamp,
  },
  {
    id: "seed-chikatg",
    slug: "chikatg",
    name: "ChikaTG",
    tagline: "100% Browser-Based Telegram Utility PWA — Zero Backend Servers",
    description:
      "A privacy-first Progressive Web App that delivers everyday Telegram power tools the official client forgot to build. Everything connects directly from your browser to Telegram's MTProto edge servers — your sessions and chats never touch an intermediary server.",
    highlights: [
      "Zero-backend MTProto architecture powered by @mtcute/web and the @mtcute/wasm SQLite runtime inside IndexedDB, with QR code and phone/2FA login, selectable API credential presets, and multi-account switching.",
      "Delete All in Group: bulk-removes every message you authored across Basic Groups, Supergroups, and Forums with a 4-second safety hold, 100-message global revoke batches, automatic FloodWait pause/resume countdowns, and up to 3 verification sweep passes.",
      "Unreads Across Groups: inspects unread mentions, reactions, poll votes, and messages grouped by forum topic with one-click mark-as-read.",
      "Installable offline-capable PWA built with React 19, TypeScript, Tailwind CSS, Vite 8, and Workbox NetworkFirst caching with version update banners.",
    ],
    tags: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "@mtcute/web", "WASM", "PWA"],
    status: "building",
    featured: true,
    sortOrder: 40,
    media: [
      {
        id: "chikatg-home",
        url: "/images/projects/chikatg-home.webp",
        device: "desktop",
        caption: "ChikaTG Home & Privacy Highlights",
        alt: "ChikaTG landing page highlighting zero-backend browser MTProto architecture and Telegram cleanup utilities",
      },
    ],
    links: [
      {
        type: "live",
        url: "https://chikatg.kmohzaid.dev/",
        label: "Launch ChikaTG",
      },
      {
        type: "github",
        url: "https://github.com/KMohZaid/ChikaTG",
        label: "GitHub",
      },
    ],
    notice: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  },
  {
    id: "seed-portfolio",
    slug: "portfolio",
    name: "Developer Portfolio & Blog CMS",
    tagline: "Terminal-Inspired Portfolio, Notion-Style Blogging Platform & Admin Dashboard",
    description:
      "My personal developer home on the web — combining an IDE/terminal-styled portfolio with a full self-hosted blogging engine, rich block editor, Telegram-backed media proxy, OAuth reader accounts, optional paid articles, and an integrated admin CMS.",
    highlights: [
      "Built with Next.js 16 (App Router), React, TypeScript, Tailwind CSS, and Framer Motion with dark/light themes, custom cursor spotlight, live GitHub contribution stats, and interactive project showcases.",
      "Integrated the Domternal rich-text editor (Classic and Notion-style modes over shared JSON documents) supporting syntax-highlighted code blocks, YouTube embeds, and inline PDF/text attachment previews.",
      "Built self-hosted PostgreSQL persistence with Better Auth OAuth accounts, Telegram-backed file upload deduplication and reference-safe unlisting, plus optional Razorpay paywalls with Recharts sales analytics.",
      "Gracefully degrades without database or payment configuration using bundled fallback content and clear admin setup states.",
    ],
    tags: ["Next.js", "TypeScript", "React", "Tailwind CSS", "PostgreSQL", "Better Auth", "Framer Motion"],
    status: "completed",
    featured: true,
    sortOrder: 50,
    media: [
      {
        id: "portfolio-home",
        url: "/images/projects/portfolio-home.webp",
        device: "desktop",
        caption: "Portfolio Hero & Developer Terminal",
        alt: "KMohZaid portfolio hero page with terminal badge, typewriter subtitle, avatar, and developer.ts snippet",
      },
    ],
    links: [
      {
        type: "live",
        url: "https://waifu.is-a.dev",
        label: "Live Site",
      },
      {
        type: "github",
        url: "https://github.com/KMohZaid/portfolio",
        label: "GitHub",
      },
    ],
    notice: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  },
];
