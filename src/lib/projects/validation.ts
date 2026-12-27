import { z } from "zod";
import { slugify } from "@/lib/blog/slug";

const safeExternalUrl = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (value) => /^https?:\/\//i.test(value),
    "URL must start with http:// or https://",
  );

const safeMediaUrl = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (value) => /^https?:\/\//i.test(value) || value.startsWith("/images/") || value.startsWith("/api/files/"),
    "Image URL must be an http(s) URL, an uploaded file path, or a local /images/ path.",
  );

export const projectMediaSchema = z.object({
  id: z.string().trim().min(1).max(80),
  url: safeMediaUrl,
  device: z.enum(["desktop", "mobile"]),
  caption: z.string().trim().max(140).optional().default(""),
  alt: z.string().trim().max(200).optional().default(""),
});

export const projectLinkSchema = z.object({
  type: z.enum(["github", "live", "demo", "bot", "telegram", "docs", "package", "video", "other"]),
  url: safeExternalUrl,
  label: z.string().trim().max(80).optional().default(""),
});

export const projectNoticeSchema = z
  .object({
    tone: z.enum(["info", "warning", "private"]),
    title: z.string().trim().max(120).optional().default(""),
    text: z.string().trim().min(1, "Notice text is required").max(600),
  })
  .nullable()
  .optional();

export const projectSchema = z.object({
  name: z.string().trim().min(1, "Project name is required").max(120),
  slug: z
    .string()
    .trim()
    .max(140)
    .transform((value) => slugify(value))
    .refine((value) => value.length > 0, "Slug must include letters or numbers"),
  tagline: z.string().trim().max(200).default(""),
  description: z.string().trim().min(1, "Description is required").max(2000),
  highlights: z
    .array(z.string().trim().min(1).max(320))
    .max(12)
    .default([]),
  tags: z
    .array(z.string().trim().min(1).max(40))
    .max(16)
    .transform((items) => [...new Set(items.map((item) => item.trim()).filter(Boolean))])
    .default([]),
  status: z.enum(["maintaining", "building", "completed", "upcoming"]).default("maintaining"),
  featured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(100),
  media: z.array(projectMediaSchema).max(20).default([]),
  links: z.array(projectLinkSchema).max(12).default([]),
  notice: projectNoticeSchema,
});

export type ProjectInput = z.infer<typeof projectSchema>;
