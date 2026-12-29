# KMohZaid Portfolio

Personal developer portfolio, interactive projects showcase, and self-hosted blogging platform built with Next.js, React, Tailwind CSS, and PostgreSQL.

## Run locally

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Requires Node.js 20.9+ and pnpm. The portfolio and `/projects` work out of the box without a database using bundled starter projects, while `/blog` renders an empty state until real posts are published in PostgreSQL (sample posts remain in code for `pnpm db:seed`). Sign-in, reader accounts, admin writes (`/admin`, `/admin/projects`), and paid articles activate automatically once PostgreSQL and at least one OAuth provider are configured.

## Scripts

- `pnpm dev` — start development server
- `pnpm build` — create production build
- `pnpm start` — serve production build
- `pnpm lint` — run ESLint
- `pnpm typecheck` — run TypeScript checks
- `pnpm db:seed` — optionally seed sample blog posts

## Features

- **Portfolio & Projects Showcase (`/`, `/projects`)**: Terminal-inspired developer portfolio with dark/light themes, live GitHub contribution stats, and a unified Desktop + Mobile stacked media slideshow with fullscreen lightbox, skill icons, typed links, and status badges (`Maintaining`, `Building`, `Completed`, `Upcoming`).
- **Blogging Platform (`/blog`, `/blog/[slug]`)**: Rich block editor based on the MIT-licensed Domternal React editor (Classic and Notion-style modes over shared JSON documents) with syntax-highlighted code blocks, YouTube embeds, inline PDF/text previews, full-text search, tag filters, and reading table of contents.
- **Admin Dashboard (`/admin`, `/admin/projects`)**: Create, edit, draft, publish, and manage posts and projects. Supports image/file uploads via URL or a Telegram bot storage proxy (deduplicated by `file_unique_id`, up to 20 MB per file, with reference-safe unlisting).
- **Optional Paid Articles (Razorpay)**: Server-verified paywalls, receipts at `/account`, and Recharts sales analytics in the admin dashboard. When Razorpay keys are not configured, checkout stays disabled and the admin dashboard displays a **Payment not configured** notice.

## Configuration

See [`.env.example`](.env.example) for the complete list of environment variables. Keep all secrets and database URLs server-side and out of tracked files.

1. **PostgreSQL & Migrations**: Set `DATABASE_URL` (and optionally `DATABASE_URL_POOLED`) and apply the idempotent migrations in order with `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f <migration>`:
   - [`migrations/001_blog.sql`](migrations/001_blog.sql) — core blog posts and uploads
   - [`migrations/002_better_auth.sql`](migrations/002_better_auth.sql) — Better Auth users, sessions, accounts, and verifications
   - [`migrations/003_blog_features.sql`](migrations/003_blog_features.sql) — tags, full-text search, and working drafts
   - [`migrations/004_telegram_uploads.sql`](migrations/004_telegram_uploads.sql) — Telegram file metadata
   - [`migrations/005_unique_telegram_uploads.sql`](migrations/005_unique_telegram_uploads.sql) — Telegram upload deduplication index
   - [`migrations/006_blog_payments.sql`](migrations/006_blog_payments.sql) — optional Razorpay paywalls and purchases
   - [`migrations/007_projects.sql`](migrations/007_projects.sql) — portfolio projects showcase, media, links, and notices
2. **Authentication (Better Auth)**: Set `AUTH_SECRET` (32+ random characters, e.g. `openssl rand -base64 48`), `BETTER_AUTH_URL` (site origin only, without `/api/auth`), and `ADMIN_EMAILS` (comma-separated admin allowlist). Configure Google, GitHub, or custom OIDC credentials with callback URLs at `/api/auth/callback/<provider>`.
3. **Telegram Uploads (optional)**: Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_UPLOAD_CHAT_ID` to enable Telegram-backed media uploads and proxied delivery.
4. **Razorpay Payments (optional)**: Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and optionally `RAZORPAY_WEBHOOK_SECRET` (webhook endpoint: `/api/payments/webhook`, event: `payment.captured`).

## Credits

The admin dashboard layout was informed by this [r/reactjs discussion](https://www.reddit.com/r/reactjs/comments/1kphbcn/comment/msxq1lx/).

## Disclaimer: Use of AI

1. My about-me section, skill descriptions, and journey are based on my own story, refined with AI assistance.
2. Since frontend is not my main focus, I used AI to help implement the UI, blogging, projects, and payment features while steering the design direction and taking inspiration from other sites.

## Honorable Mentions

1. [Mahesh Babu](https://www.maheshbabu11.dev/) — [GitHub](https://github.com/MaheshBabu11)
2. [Farman Ansari](https://www.imsahil.org/) — [GitHub](https://github.com/Sahil0976)

There are many more portfolio websites I looked at for inspiration, and those two inspired me the most.
