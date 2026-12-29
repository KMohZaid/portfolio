# Project instructions

- Read local, untracked `PERSONAL_CLAUDE.md` when present for private environment and test-deployment settings. Keep personal hostnames, domains, usernames, paths, and credentials out of tracked files.
- Preserve any configured test port when running test deployments, and never migrate or deploy to production databases without explicit confirmation.
- Write clean commit messages authored as the repository owner with no `Co-Authored-By` trailers (third-party co-author trailers block Vercel Hobby auto-deployments).
- Keep secrets out of tracked files, logs, and client bundles; only edit `.env*` files when explicitly asked.
