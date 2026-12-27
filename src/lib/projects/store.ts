import "server-only";
import { isDatabaseConfigured, query, withTransaction } from "@/lib/blog/db";
import { acquireUploadReferenceLock, ensureUploadUrlsActive } from "@/lib/blog/uploads";
import { defaultProjects } from "./default-projects";
import { PROJECT_STATUS_META, type ProjectItem, type ProjectLink, type ProjectMediaItem, type ProjectNotice, type ProjectStatus } from "./types";
import type { ProjectInput } from "./validation";

type ProjectRow = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  highlights: unknown;
  tags: string[];
  status: ProjectStatus;
  featured: boolean;
  sort_order: number;
  media: unknown;
  links: unknown;
  notice: unknown;
  created_at: Date | string;
  updated_at: Date | string;
};

const COLUMNS =
  "id,slug,name,tagline,description,highlights,tags,status,featured,sort_order,media,links,notice,created_at,updated_at";

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function asMediaArray(value: unknown): ProjectMediaItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is ProjectMediaItem => {
    if (!item || typeof item !== "object") return false;
    const candidate = item as Record<string, unknown>;
    return (
      typeof candidate.id === "string" &&
      typeof candidate.url === "string" &&
      (candidate.device === "desktop" || candidate.device === "mobile")
    );
  });
}

function asLinksArray(value: unknown): ProjectLink[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is ProjectLink => {
    if (!item || typeof item !== "object") return false;
    const candidate = item as Record<string, unknown>;
    return typeof candidate.type === "string" && typeof candidate.url === "string";
  });
}

function asNotice(value: unknown): ProjectNotice | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Record<string, unknown>;
  if (
    (candidate.tone === "info" || candidate.tone === "warning" || candidate.tone === "private") &&
    typeof candidate.text === "string" &&
    candidate.text.trim().length > 0
  ) {
    return {
      tone: candidate.tone,
      title: typeof candidate.title === "string" ? candidate.title : undefined,
      text: candidate.text,
    };
  }
  return null;
}

function serialize(row: ProjectRow): ProjectItem {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline ?? "",
    description: row.description ?? "",
    highlights: asStringArray(row.highlights),
    tags: row.tags ?? [],
    status: row.status,
    featured: Boolean(row.featured),
    sortOrder: Number(row.sort_order ?? 100),
    media: asMediaArray(row.media),
    links: asLinksArray(row.links),
    notice: asNotice(row.notice),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

export function sortProjects(projects: ProjectItem[]): ProjectItem[] {
  return [...projects].sort((a, b) => {
    const rankDiff = PROJECT_STATUS_META[a.status].rank - PROJECT_STATUS_META[b.status].rank;
    if (rankDiff !== 0) return rankDiff;
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.name.localeCompare(b.name);
  });
}

function getUploadUrlsFromMedia(media: ProjectMediaItem[]): string[] {
  return [...new Set(media.map((item) => item.url).filter((url) => url.startsWith("/api/files/")))];
}

function isMissingTableError(error: unknown): boolean {
  return Boolean(error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "42P01");
}

export async function listProjects(): Promise<{ projects: ProjectItem[]; source: "database" | "default" }> {
  if (!isDatabaseConfigured()) {
    return { projects: sortProjects(defaultProjects), source: "default" };
  }
  try {
    const { rows } = await query<ProjectRow>(
      `SELECT ${COLUMNS} FROM portfolio_projects ORDER BY sort_order ASC, updated_at DESC`,
    );
    if (rows.length === 0) {
      return { projects: sortProjects(defaultProjects), source: "default" };
    }
    return { projects: sortProjects(rows.map(serialize)), source: "database" };
  } catch (error) {
    if (isMissingTableError(error)) {
      return { projects: sortProjects(defaultProjects), source: "default" };
    }
    throw error;
  }
}

export async function listAdminProjects(): Promise<{
  projects: ProjectItem[];
  source: "database" | "default";
  tableMissing: boolean;
}> {
  if (!isDatabaseConfigured()) {
    return { projects: sortProjects(defaultProjects), source: "default", tableMissing: false };
  }
  try {
    const { rows } = await query<ProjectRow>(
      `SELECT ${COLUMNS} FROM portfolio_projects ORDER BY sort_order ASC, updated_at DESC`,
    );
    return { projects: sortProjects(rows.map(serialize)), source: "database", tableMissing: false };
  } catch (error) {
    if (isMissingTableError(error)) {
      return { projects: sortProjects(defaultProjects), source: "default", tableMissing: true };
    }
    throw error;
  }
}

export async function getProjectById(id: string): Promise<ProjectItem | null> {
  if (!isDatabaseConfigured()) {
    return defaultProjects.find((project) => project.id === id) ?? null;
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { rows } = await query<ProjectRow>(`SELECT ${COLUMNS} FROM portfolio_projects WHERE id=$1 LIMIT 1`, [id]);
  return rows[0] ? serialize(rows[0]) : null;
}

export async function projectSlugInUse(slug: string, exceptId?: string): Promise<boolean> {
  const isUuid = Boolean(exceptId && /^[0-9a-f-]{36}$/i.test(exceptId));
  const { rows } = await query<{ exists: boolean }>(
    "SELECT EXISTS (SELECT 1 FROM portfolio_projects WHERE slug=$1 AND (NOT $2::boolean OR id <> $3::uuid)) AS exists",
    [slug, isUuid, isUuid ? exceptId : null],
  );
  return Boolean(rows[0]?.exists);
}

export async function saveProject(input: ProjectInput, id?: string): Promise<ProjectItem> {
  return withTransaction(async (client) => {
    await acquireUploadReferenceLock(client);
    await ensureUploadUrlsActive(getUploadUrlsFromMedia(input.media), client);
    const noticeJson = input.notice?.text ? JSON.stringify(input.notice) : null;
    const now = new Date().toISOString();
    const result = id
      ? await client.query<ProjectRow>(
          `UPDATE portfolio_projects
           SET slug=$1, name=$2, tagline=$3, description=$4, highlights=$5::jsonb, tags=$6,
               status=$7, featured=$8, sort_order=$9, media=$10::jsonb, links=$11::jsonb,
               notice=$12::jsonb, updated_at=$13
           WHERE id=$14
           RETURNING ${COLUMNS}`,
          [
            input.slug,
            input.name,
            input.tagline,
            input.description,
            JSON.stringify(input.highlights),
            input.tags,
            input.status,
            input.featured,
            input.sortOrder,
            JSON.stringify(input.media),
            JSON.stringify(input.links),
            noticeJson,
            now,
            id,
          ],
        )
      : await client.query<ProjectRow>(
          `INSERT INTO portfolio_projects
             (slug, name, tagline, description, highlights, tags, status, featured, sort_order, media, links, notice, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12::jsonb,$13,$13)
           RETURNING ${COLUMNS}`,
          [
            input.slug,
            input.name,
            input.tagline,
            input.description,
            JSON.stringify(input.highlights),
            input.tags,
            input.status,
            input.featured,
            input.sortOrder,
            JSON.stringify(input.media),
            JSON.stringify(input.links),
            noticeJson,
            now,
          ],
        );
    if (!result.rows[0]) throw new Error("Project not found");
    return serialize(result.rows[0]);
  });
}

export async function deleteProject(id: string): Promise<boolean> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return false;
  const { rowCount } = await query("DELETE FROM portfolio_projects WHERE id=$1", [id]);
  return Boolean(rowCount);
}

export async function seedDefaultProjects(): Promise<number> {
  return withTransaction(async (client) => {
    let inserted = 0;
    for (const project of defaultProjects) {
      const result = await client.query(
        `INSERT INTO portfolio_projects
           (slug, name, tagline, description, highlights, tags, status, featured, sort_order, media, links, notice)
         VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12::jsonb)
         ON CONFLICT (slug) DO NOTHING`,
        [
          project.slug,
          project.name,
          project.tagline,
          project.description,
          JSON.stringify(project.highlights),
          project.tags,
          project.status,
          project.featured,
          project.sortOrder,
          JSON.stringify(project.media),
          JSON.stringify(project.links),
          project.notice ? JSON.stringify(project.notice) : null,
        ],
      );
      inserted += result.rowCount ?? 0;
    }
    return inserted;
  });
}
