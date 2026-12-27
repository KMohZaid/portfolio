"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Link2,
  LoaderCircle,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Trash2,
} from "lucide-react";
import { slugify } from "@/lib/blog/slug";
import { MAX_UPLOAD_BYTES } from "@/lib/blog/upload-constants";
import {
  PROJECT_LINK_TYPE_META,
  PROJECT_STATUS_META,
  type ProjectItem,
  type ProjectLink,
  type ProjectLinkType,
  type ProjectMediaDevice,
  type ProjectMediaItem,
  type ProjectNoticeTone,
  type ProjectStatus,
} from "@/lib/projects/types";
import { ProjectLinkButtons } from "./ProjectLinkButtons";
import { ProjectMediaShowcase } from "./ProjectMediaShowcase";

function newMediaId() {
  return `media-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ProjectForm({
  project,
  databaseConfigured = true,
}: {
  project?: ProjectItem;
  databaseConfigured?: boolean;
}) {
  const router = useRouter();
  const isEditing = Boolean(project && /^[0-9a-f-]{36}$/i.test(project.id));

  const [name, setName] = useState(project?.name ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [manualSlug, setManualSlug] = useState(Boolean(project));
  const [tagline, setTagline] = useState(project?.tagline ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [highlights, setHighlights] = useState<string[]>(project?.highlights ?? []);
  const [highlightDraft, setHighlightDraft] = useState("");
  const [tags, setTags] = useState<string[]>(project?.tags ?? []);
  const [tagDraft, setTagDraft] = useState("");
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? "maintaining");
  const [featured, setFeatured] = useState(project?.featured ?? true);
  const [sortOrder, setSortOrder] = useState(String(project?.sortOrder ?? 100));

  const [media, setMedia] = useState<ProjectMediaItem[]>(project?.media ?? []);
  const [imageUrlDraft, setImageUrlDraft] = useState("");
  const [imageDeviceDraft, setImageDeviceDraft] = useState<ProjectMediaDevice>("desktop");
  const [imageCaptionDraft, setImageCaptionDraft] = useState("");
  const [uploading, setUploading] = useState(false);

  const [links, setLinks] = useState<ProjectLink[]>(
    project?.links ?? [],
  );

  const [noticeEnabled, setNoticeEnabled] = useState(Boolean(project?.notice?.text));
  const [noticeTone, setNoticeTone] = useState<ProjectNoticeTone>(project?.notice?.tone ?? "info");
  const [noticeTitle, setNoticeTitle] = useState(project?.notice?.title ?? "");
  const [noticeText, setNoticeText] = useState(project?.notice?.text ?? "");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function addTags(raw = tagDraft) {
    const items = raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (items.length) {
      setTags((current) => [...new Set([...current, ...items])].slice(0, 16));
    }
    setTagDraft("");
  }

  function addHighlight() {
    const cleaned = highlightDraft.trim();
    if (!cleaned) return;
    setHighlights((current) => [...current, cleaned].slice(0, 12));
    setHighlightDraft("");
  }

  function moveHighlight(index: number, delta: -1 | 1) {
    setHighlights((current) => {
      const next = index + delta;
      if (next < 0 || next >= current.length) return current;
      const copy = [...current];
      [copy[index], copy[next]] = [copy[next], copy[index]];
      return copy;
    });
  }

  function addImageByUrl() {
    const url = imageUrlDraft.trim();
    if (!url) return;
    if (!(/^https?:\/\//i.test(url) || url.startsWith("/images/") || url.startsWith("/api/files/"))) {
      setError("Image URL must start with https://, http://, /images/, or /api/files/.");
      return;
    }
    setError("");
    setMedia((current) => [
      ...current,
      {
        id: newMediaId(),
        url,
        device: imageDeviceDraft,
        caption: imageCaptionDraft.trim(),
        alt: imageCaptionDraft.trim() || `${name || "Project"} screenshot`,
      },
    ]);
    setImageUrlDraft("");
    setImageCaptionDraft("");
  }

  async function uploadImageViaTelegram(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file to upload.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError("Images must be 20 MB or smaller.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "image");
      const response = await fetch("/api/admin/uploads", { method: "POST", body: formData });
      const text = await response.text();
      let result: { upload?: { url?: string }; error?: string };
      try {
        result = JSON.parse(text);
      } catch {
        throw new Error("Image upload endpoint returned an invalid response.");
      }
      if (!response.ok || typeof result.upload?.url !== "string") {
        throw new Error(result.error ?? "Telegram image upload failed.");
      }
      const caption = imageCaptionDraft.trim() || file.name.replace(/\.[^.]+$/, "");
      setMedia((current) => [
        ...current,
        {
          id: newMediaId(),
          url: result.upload!.url!,
          device: imageDeviceDraft,
          caption,
          alt: caption,
        },
      ]);
      setImageCaptionDraft("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Telegram image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function moveMedia(index: number, delta: -1 | 1) {
    setMedia((current) => {
      const next = index + delta;
      if (next < 0 || next >= current.length) return current;
      const copy = [...current];
      [copy[index], copy[next]] = [copy[next], copy[index]];
      return copy;
    });
  }

  function addLink() {
    setLinks((current) => [...current, { type: "github", url: "", label: "" }]);
  }

  function updateLink(index: number, patch: Partial<ProjectLink>) {
    setLinks((current) => current.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removeLink(index: number) {
    setLinks((current) => current.filter((_, i) => i !== index));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!databaseConfigured) {
      setError("PostgreSQL is not configured. Configure DATABASE_URL to persist project changes.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const cleanedLinks = links
        .map((link) => ({
          type: link.type,
          url: link.url.trim(),
          label: link.label?.trim() ?? "",
        }))
        .filter((link) => link.url.length > 0);

      const payload = {
        name: name.trim(),
        slug: (slug || slugify(name)).trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        highlights: highlights.map((item) => item.trim()).filter(Boolean),
        tags,
        status,
        featured,
        sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 100,
        media,
        links: cleanedLinks,
        notice:
          noticeEnabled && noticeText.trim()
            ? { tone: noticeTone, title: noticeTitle.trim(), text: noticeText.trim() }
            : null,
      };

      const response = await fetch(
        isEditing ? `/api/admin/projects/${project!.id}` : "/api/admin/projects",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error ?? "Unable to save project.");
      }
      router.push("/admin/projects");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save project.");
    } finally {
      setBusy(false);
    }
  }

  const validPreviewLinks = links.filter((link) => /^https?:\/\//i.test(link.url.trim()));

  return (
    <form onSubmit={(event) => void save(event)} className="space-y-6">
      {!databaseConfigured && (
        <div role="status" className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
          PostgreSQL is not configured in this environment. You can explore the editor and preview below, and saving will become active once <code className="font-mono">DATABASE_URL</code> and <code className="font-mono">migrations/007_projects.sql</code> are configured.
        </div>
      )}

      {/* Basic identity */}
      <section className="space-y-4 rounded-xl border border-border bg-card p-5">
        <h2 className="font-mono text-base font-semibold text-foreground">Project details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="project-name" className="mb-1.5 block text-sm font-medium">
              Project name
            </label>
            <input
              id="project-name"
              required
              maxLength={120}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (!manualSlug) setSlug(slugify(event.target.value));
              }}
              placeholder="e.g. ChikaTG"
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <label htmlFor="project-slug" className="mb-1.5 block text-sm font-medium">
              Slug
            </label>
            <input
              id="project-slug"
              required
              maxLength={140}
              value={slug}
              onChange={(event) => {
                setManualSlug(true);
                setSlug(slugify(event.target.value));
              }}
              placeholder="chikatg"
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label htmlFor="project-tagline" className="mb-1.5 block text-sm font-medium">
            Short title / tagline
          </label>
          <input
            id="project-tagline"
            maxLength={200}
            value={tagline}
            onChange={(event) => setTagline(event.target.value)}
            placeholder="e.g. 100% Browser-Based Telegram Utility PWA — Zero Backend Servers"
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
          />
        </div>

        <div>
          <label htmlFor="project-description" className="mb-1.5 block text-sm font-medium">
            Description
          </label>
          <textarea
            id="project-description"
            required
            rows={4}
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Explain what this project solves, how it works, and why you built it."
            className="w-full resize-y rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="project-status" className="mb-1.5 block text-sm font-medium">
              Status &amp; section
            </label>
            <select
              id="project-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as ProjectStatus)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
            >
              {(Object.keys(PROJECT_STATUS_META) as ProjectStatus[]).map((key) => (
                <option key={key} value={key}>
                  {PROJECT_STATUS_META[key].label} (
                  {PROJECT_STATUS_META[key].section === "released" ? "Released" : "Upcoming"})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="project-order" className="mb-1.5 block text-sm font-medium">
              Sort order
            </label>
            <input
              id="project-order"
              type="number"
              min={0}
              max={9999}
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 font-mono text-sm outline-none focus:border-primary"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span>Show on homepage</span>
            </label>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="space-y-3 rounded-xl border border-border bg-card p-5">
        <div>
          <h2 className="font-mono text-base font-semibold text-foreground">What was built (highlights)</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Key engineering features, architecture choices, or milestones shown inside the project card.
          </p>
        </div>
        <div className="flex gap-2">
          <input
            value={highlightDraft}
            onChange={(event) => setHighlightDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addHighlight();
              }
            }}
            placeholder="Add a technical highlight and press Enter…"
            className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={addHighlight}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm hover:border-primary"
          >
            <Plus size={15} /> Add
          </button>
        </div>
        {highlights.length > 0 && (
          <ul className="space-y-2">
            {highlights.map((item, index) => (
              <li key={index} className="flex items-start gap-2 rounded-lg border border-border bg-background/70 p-2.5 text-sm">
                <input
                  value={item}
                  onChange={(event) =>
                    setHighlights((current) =>
                      current.map((entry, i) => (i === index ? event.target.value : entry)),
                    )
                  }
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" onClick={() => moveHighlight(index, -1)} aria-label="Move up" className="rounded p-1 text-muted-foreground hover:text-primary"><ArrowUp size={14} /></button>
                  <button type="button" onClick={() => moveHighlight(index, 1)} aria-label="Move down" className="rounded p-1 text-muted-foreground hover:text-primary"><ArrowDown size={14} /></button>
                  <button type="button" onClick={() => setHighlights((current) => current.filter((_, i) => i !== index))} aria-label="Remove highlight" className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Tags */}
      <section className="space-y-3 rounded-xl border border-border bg-card p-5">
        <label htmlFor="project-tags" className="block font-mono text-base font-semibold text-foreground">
          Tags / Tech stack
        </label>
        <div className="flex flex-wrap gap-2 rounded-lg border border-border bg-background p-2.5">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTags((current) => current.filter((entry) => entry !== tag))}
              className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs text-primary hover:border-destructive hover:text-destructive"
            >
              {tag} ×
            </button>
          ))}
          <input
            id="project-tags"
            value={tagDraft}
            onChange={(event) => {
              const value = event.target.value;
              if (value.includes(",")) {
                const parts = value.split(",");
                addTags(parts.slice(0, -1).join(","));
                setTagDraft(parts.at(-1) ?? "");
              } else {
                setTagDraft(value);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault();
                addTags();
              }
            }}
            onBlur={() => {
              if (tagDraft.trim()) addTags();
            }}
            placeholder="Python, Next.js, PostgreSQL… (comma or Enter)"
            className="min-w-48 flex-1 bg-transparent px-1.5 py-1 text-sm outline-none"
          />
        </div>
      </section>

      {/* Links */}
      <section className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-mono text-base font-semibold text-foreground">
              <Link2 size={16} className="text-primary" />
              <span>Links</span>
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Add GitHub repos, live sites, demos, Telegram bots, or docs. Leave empty for private or closed-source projects.
            </p>
          </div>
          <button
            type="button"
            onClick={addLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm hover:border-primary"
          >
            <Plus size={15} /> Add link
          </button>
        </div>

        {links.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
            No links added yet. Click &ldquo;Add link&rdquo; to attach a GitHub repository, live demo, or Telegram bot.
          </p>
        ) : (
          <div className="space-y-3">
            {links.map((link, index) => (
              <div key={index} className="grid gap-2.5 rounded-lg border border-border bg-background/70 p-3 sm:grid-cols-[160px_1fr_180px_auto]">
                <select
                  aria-label="Link type"
                  value={link.type}
                  onChange={(event) => updateLink(index, { type: event.target.value as ProjectLinkType })}
                  className="rounded-lg border border-border bg-background px-2.5 py-2 text-sm outline-none focus:border-primary"
                >
                  {(Object.keys(PROJECT_LINK_TYPE_META) as ProjectLinkType[]).map((type) => (
                    <option key={type} value={type}>
                      {PROJECT_LINK_TYPE_META[type].label}
                    </option>
                  ))}
                </select>
                <input
                  type="url"
                  aria-label="Link URL"
                  value={link.url}
                  onChange={(event) => updateLink(index, { url: event.target.value })}
                  placeholder="https://github.com/..."
                  className="min-w-0 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <input
                  aria-label="Custom button label"
                  value={link.label ?? ""}
                  onChange={(event) => updateLink(index, { label: event.target.value })}
                  placeholder={PROJECT_LINK_TYPE_META[link.type].defaultButtonLabel}
                  className="min-w-0 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => removeLink(index)}
                  aria-label="Remove link"
                  className="inline-flex items-center justify-center rounded-lg border border-border px-2.5 py-2 text-muted-foreground hover:border-destructive hover:text-destructive"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}

        {validPreviewLinks.length > 0 && (
          <div className="rounded-lg border border-border/70 bg-background/50 p-3">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Button preview
            </p>
            <ProjectLinkButtons links={validPreviewLinks} />
          </div>
        )}
      </section>

      {/* Media screenshots */}
      <section className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div>
          <h2 className="font-mono text-base font-semibold text-foreground">
            Screenshots &amp; UI previews <span className="text-xs font-normal text-muted-foreground">(optional, recommended)</span>
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Upload images via the Telegram storage proxy or paste an image URL. Mix Desktop and Mobile views to automatically enable the Desktop/Mobile switcher; add multiple images of the same type to enable the interactive card-swap stack.
          </p>
        </div>

        <div className="space-y-3 rounded-lg border border-border bg-background/70 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">Device framing:</span>
            <button
              type="button"
              onClick={() => setImageDeviceDraft("desktop")}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs ${
                imageDeviceDraft === "desktop"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <Monitor size={13} /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setImageDeviceDraft("mobile")}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs ${
                imageDeviceDraft === "mobile"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <Smartphone size={13} /> Mobile
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              value={imageCaptionDraft}
              onChange={(event) => setImageCaptionDraft(event.target.value)}
              placeholder="Optional caption (e.g. Home, Catalog Browse)"
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <div className="flex gap-2">
              <input
                value={imageUrlDraft}
                onChange={(event) => setImageUrlDraft(event.target.value)}
                placeholder="Paste image URL or /images/projects/..."
                className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={addImageByUrl}
                className="shrink-0 rounded-lg border border-border px-3 py-2 text-sm hover:border-primary"
              >
                Add URL
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3.5 py-2 text-sm text-primary hover:bg-primary/20">
              {uploading ? <LoaderCircle size={15} className="animate-spin" /> : <ImagePlus size={15} />}
              <span>{uploading ? "Uploading to Telegram…" : "Upload image (Telegram)"}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={uploading || busy}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (file) void uploadImageViaTelegram(file);
                }}
              />
            </label>
            <span className="text-xs text-muted-foreground">Max 20 MB · uses configured Telegram upload bot</span>
          </div>
        </div>

        {media.length > 0 && (
          <div className="space-y-4">
            <div className="space-y-2">
              {media.map((item, index) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-background/70 p-2.5"
                >
                  <img
                    src={item.url}
                    alt={item.alt || item.caption || ""}
                    className="h-12 w-20 shrink-0 rounded border border-border bg-zinc-950 object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <input
                      value={item.caption ?? ""}
                      onChange={(event) =>
                        setMedia((current) =>
                          current.map((entry, i) =>
                            i === index ? { ...entry, caption: event.target.value } : entry,
                          ),
                        )
                      }
                      placeholder="Caption"
                      className="w-full rounded border border-border bg-background px-2 py-1 text-xs outline-none focus:border-primary"
                    />
                    <p className="truncate font-mono text-[11px] text-muted-foreground">{item.url}</p>
                  </div>
                  <select
                    aria-label="Screenshot device type"
                    value={item.device}
                    onChange={(event) =>
                      setMedia((current) =>
                        current.map((entry, i) =>
                          i === index
                            ? { ...entry, device: event.target.value as ProjectMediaDevice }
                            : entry,
                        ),
                      )
                    }
                    className="rounded-lg border border-border bg-background px-2.5 py-1.5 font-mono text-xs"
                  >
                    <option value="desktop">Desktop</option>
                    <option value="mobile">Mobile</option>
                  </select>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => moveMedia(index, -1)} aria-label="Move image up" className="rounded p-1 text-muted-foreground hover:text-primary"><ArrowUp size={14} /></button>
                    <button type="button" onClick={() => moveMedia(index, 1)} aria-label="Move image down" className="rounded p-1 text-muted-foreground hover:text-primary"><ArrowDown size={14} /></button>
                    <button type="button" onClick={() => setMedia((current) => current.filter((_, i) => i !== index))} aria-label="Remove image" className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-border/80 bg-background/50 p-4">
              <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Live media showcase preview
              </p>
              <div className="mx-auto max-w-2xl">
                <ProjectMediaShowcase projectName={name || "Project Preview"} media={media} compact />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Optional card notice */}
      <section className="space-y-3 rounded-xl border border-border bg-card p-5">
        <label className="inline-flex cursor-pointer items-center gap-2.5 font-mono text-base font-semibold text-foreground">
          <input
            type="checkbox"
            checked={noticeEnabled}
            onChange={(event) => setNoticeEnabled(event.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          <span>Show callout notice inside project card</span>
        </label>
        <p className="text-xs text-muted-foreground">
          Useful for private/educational disclaimers, anti-abuse notes, or older-repo explanations.
        </p>
        {noticeEnabled && (
          <div className="grid gap-3 pt-1">
            <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
              <select
                aria-label="Notice tone"
                value={noticeTone}
                onChange={(event) => setNoticeTone(event.target.value as ProjectNoticeTone)}
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
              >
                <option value="info">Info</option>
                <option value="warning">Warning / Note</option>
                <option value="private">Closed source / Private</option>
              </select>
              <input
                value={noticeTitle}
                onChange={(event) => setNoticeTitle(event.target.value)}
                placeholder="Optional notice heading"
                maxLength={120}
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>
            <textarea
              rows={2}
              value={noticeText}
              onChange={(event) => setNoticeText(event.target.value)}
              placeholder="Explain why the source is private, older, or restricted…"
              maxLength={600}
              className="w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </div>
        )}
      </section>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/admin/projects")}
          className="rounded-lg border border-border px-4 py-2.5 text-sm hover:border-primary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={busy || uploading}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {busy ? <LoaderCircle size={15} className="animate-spin" /> : <Save size={15} />}
          <span>{busy ? "Saving…" : isEditing ? "Save project" : "Create project"}</span>
        </button>
      </div>
    </form>
  );
}
