export type AnnouncementTag =
  | "update"
  | "release"
  | "maintenance"
  | "security"
  | "general"

export type AnnouncementApp = "flick" | "latch" | "both" | "ecosystem"

export type AttachmentKind = "image" | "video" | "file"

export interface Attachment {
  path: string
  url: string
  name: string
  type: string
  size: number
  kind: AttachmentKind
}

export interface Announcement {
  id: string
  created_at: string
  updated_at: string
  title: string
  date: string
  body: string
  tag: AnnouncementTag
  app: AnnouncementApp
  pinned: boolean
  published: boolean
  attachments: Attachment[]
}

export interface AnnouncementInput {
  id?: string
  title: string
  date: string
  body: string
  tag: AnnouncementTag
  app: AnnouncementApp
  pinned: boolean
  published: boolean
  attachments: Attachment[]
}

export const TAG_META: Record<AnnouncementTag, { label: string; color: string }> = {
  update: { label: "Update", color: "var(--accent)" },
  release: { label: "Release", color: "#22C55E" },
  maintenance: { label: "Maintenance", color: "#F97316" },
  security: { label: "Security", color: "#EF4444" },
  general: { label: "General", color: "#6A6A70" },
}

export const APP_META: Record<AnnouncementApp, { label: string; logo?: string }> = {
  flick: { label: "Flick", logo: "/assets/logos/flick_logo.svg" },
  latch: { label: "Latch", logo: "/assets/logos/latch_logo.svg" },
  both: { label: "Ecosystem" },
  ecosystem: { label: "Ecosystem" },
}

export function getTagMeta(tag: string): { label: string; color: string } {
  return Object.hasOwn(TAG_META, tag)
    ? TAG_META[tag as AnnouncementTag]
    : TAG_META.general
}

export function getAppMeta(app: string): { label: string; logo?: string } {
  return Object.hasOwn(APP_META, app)
    ? APP_META[app as AnnouncementApp]
    : APP_META.ecosystem
}

export function attachmentUrl(
  attachment: Pick<Attachment, "path">,
  download = false,
): string {
  const params = new URLSearchParams({ path: attachment.path })
  if (download) params.set("download", "1")
  return `/api/attachments?${params.toString()}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function parseAttachment(value: unknown): Attachment | null {
  if (!isRecord(value)) return null
  if (
    typeof value.path !== "string" ||
    !value.path ||
    typeof value.url !== "string" ||
    typeof value.name !== "string" ||
    typeof value.type !== "string" ||
    typeof value.size !== "number" ||
    !Number.isFinite(value.size) ||
    value.size < 0 ||
    (value.kind !== "image" && value.kind !== "video" && value.kind !== "file")
  ) {
    return null
  }
  return {
    path: value.path,
    url: value.url,
    name: value.name,
    type: value.type,
    size: value.size,
    kind: value.kind,
  }
}

export function parseAnnouncement(value: unknown): Announcement | null {
  if (!isRecord(value)) return null
  if (
    typeof value.id !== "string" ||
    !value.id ||
    typeof value.title !== "string" ||
    !value.title ||
    typeof value.date !== "string" ||
    !value.date ||
    typeof value.body !== "string" ||
    typeof value.tag !== "string" ||
    !Object.hasOwn(TAG_META, value.tag) ||
    typeof value.app !== "string" ||
    !Object.hasOwn(APP_META, value.app) ||
    typeof value.pinned !== "boolean" ||
    typeof value.published !== "boolean" ||
    !Array.isArray(value.attachments)
  ) {
    return null
  }
  const attachments = value.attachments
    .map(parseAttachment)
    .filter((attachment): attachment is Attachment => attachment !== null)
  return {
    id: value.id,
    created_at: typeof value.created_at === "string" ? value.created_at : "",
    updated_at: typeof value.updated_at === "string" ? value.updated_at : "",
    title: value.title,
    date: value.date,
    body: value.body,
    tag: value.tag as AnnouncementTag,
    app: value.app as AnnouncementApp,
    pinned: value.pinned,
    published: value.published,
    attachments,
  }
}

export function parseAnnouncementList(value: unknown): Announcement[] {
  if (!Array.isArray(value)) return []
  return value
    .map(parseAnnouncement)
    .filter((announcement): announcement is Announcement => announcement !== null)
}

export const TAG_OPTIONS = Object.entries(TAG_META).map(([key, meta]) => ({
  key: key as AnnouncementTag,
  ...meta,
}))

export const APP_OPTIONS = Object.entries(APP_META).map(([key, meta]) => ({
  key: key as AnnouncementApp,
  ...meta,
}))

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export const panelStyle = {
  borderTop: "1px solid transparent",
  borderBottom: "1px solid transparent",
  borderImage:
    "linear-gradient(to right, transparent 0%, rgba(255,255,255,0.12) 15%, rgba(255,255,255,0.12) 85%, transparent 100%) 1",
} as const

// ponytail: regex strip — known ceiling: raw HTML, nested formatting, and
// GFM tables won't flatten cleanly. Upgrade to an mdast walker if excerpts
// ever need structure-aware truncation.
export function excerpt(body: string, max = 180): string {
  const text = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^[#>\-*+]+\s+/gm, " ")
    .replace(/[*_~]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text
}
