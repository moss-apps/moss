import crypto from "node:crypto"
import { isIP } from "node:net"
import { createClient } from "@supabase/supabase-js"
import { Redis } from "@upstash/redis"
import { z } from "zod"

export interface ApiRequest {
  method?: string
  headers: Record<string, string | string[] | undefined>
  body: Record<string, unknown> | string | undefined
  query: Record<string, string | string[] | undefined>
}

export interface ApiResponse {
  status: (code: number) => ApiResponse
  json: (data: unknown) => ApiResponse
  setHeader: (key: string, value: string | string[]) => ApiResponse
  end: (data?: string) => ApiResponse
}

export const ATTACHMENTS_BUCKET = "announcements"
export const MAX_ATTACHMENT_SIZE = 25 * 1024 * 1024
const SESSION_COOKIE = "moss_admin_session"
const SESSION_TTL_SECONDS = 2 * 60 * 60
const RATE_LIMIT_WINDOW_SECONDS = 15 * 60
const RATE_LIMIT_FAIL_THRESHOLD = 5
const RATE_LIMIT_LOCK_THRESHOLD = 10
const RATE_LIMIT_LOCK_SECONDS = 30 * 60

export type AttachmentKind = "image" | "video" | "file"

export function kindFromMime(mime: string): AttachmentKind {
  if (mime.startsWith("image/")) return "image"
  if (mime.startsWith("video/")) return "video"
  return "file"
}

export const ATTACHMENT_PATH_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[A-Za-z0-9][A-Za-z0-9._-]{0,254}$/i

export function attachmentProxyUrl(path: string): string {
  return `/api/attachments?path=${encodeURIComponent(path)}`
}

export const attachmentSchema = z.object({
  path: z.string().min(1).max(300).regex(ATTACHMENT_PATH_RE),
  url: z.string().min(1).max(2048),
  name: z.string().min(1).max(255),
  type: z.string().min(1).max(255),
  size: z.number().int().nonnegative().max(MAX_ATTACHMENT_SIZE),
  kind: z.enum(["image", "video", "file"]),
})

const announcementFields = {
  title: z.string().trim().min(1).max(200),
  date: z.string().min(1),
  body: z.string().max(50000),
  tag: z.enum(["update", "release", "maintenance", "security", "general"]),
  app: z.enum(["flick", "latch", "both", "ecosystem"]),
  pinned: z.boolean(),
  published: z.boolean(),
  attachments: z.array(attachmentSchema).max(50),
}

export const announcementSchema = z.object({
  // id optional on insert so attachments can be uploaded before the row exists
  id: z.string().uuid().optional(),
  title: announcementFields.title,
  date: announcementFields.date,
  body: announcementFields.body.default(""),
  tag: announcementFields.tag,
  app: announcementFields.app,
  pinned: announcementFields.pinned.default(false),
  published: announcementFields.published.default(false),
  attachments: announcementFields.attachments.default([]),
})

// PATCH fields are all optional and intentionally have no defaults: an omitted
// field must stay untouched rather than being reset to its create default.
export const announcementUpdateSchema = z
  .object({
    title: announcementFields.title.optional(),
    date: announcementFields.date.optional(),
    body: announcementFields.body.optional(),
    tag: announcementFields.tag.optional(),
    app: announcementFields.app.optional(),
    pinned: announcementFields.pinned.optional(),
    published: announcementFields.published.optional(),
    attachments: announcementFields.attachments.optional(),
  })
  .strict()

export type AnnouncementAttachmentRecord = z.infer<typeof attachmentSchema>

export function bindAttachments(
  announcementId: string | undefined,
  attachments: AnnouncementAttachmentRecord[],
):
  | { ok: true; attachments: AnnouncementAttachmentRecord[] }
  | { ok: false; error: string } {
  if (attachments.length === 0) return { ok: true, attachments: [] }
  if (!announcementId) {
    return { ok: false, error: "Announcement id is required for attachments" }
  }
  const prefix = `${announcementId}/`
  for (const attachment of attachments) {
    if (!attachment.path.startsWith(prefix)) {
      return { ok: false, error: "Attachment path does not belong to this announcement" }
    }
  }
  return {
    ok: true,
    attachments: attachments.map((attachment) => ({
      ...attachment,
      url: attachmentProxyUrl(attachment.path),
    })),
  }
}

function getAdminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD
  return password && password.length >= 16 ? password : null
}

export function setAdminResponseHeaders(res: ApiResponse): void {
  res.setHeader("Cache-Control", "private, no-store, max-age=0")
  res.setHeader("Pragma", "no-cache")
  res.setHeader("X-Robots-Tag", "noindex, nofollow")
}

// Used only by the login endpoint. Session-authenticated routes use verifyAuth().
export function verifyPassword(req: ApiRequest): boolean {
  const expected = getAdminPassword()
  if (!expected) return false
  const provided = req.headers["authorization"]
  if (typeof provided !== "string" || !provided) return false
  const hashA = crypto.createHash("sha256").update(provided).digest()
  const hashB = crypto.createHash("sha256").update(expected).digest()
  return crypto.timingSafeEqual(hashA, hashB)
}

function getSessionSecret(): Buffer | null {
  const explicit = process.env.ADMIN_SESSION_SECRET
  if (explicit && explicit.length >= 32) return Buffer.from(explicit)
  const password = getAdminPassword()
  if (!password) return null
  return crypto
    .createHmac("sha256", "moss-admin-session-v1")
    .update(password)
    .digest()
}

function signSessionPayload(payload: string, secret: Buffer): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url")
}

interface SessionPayload {
  iat: number
  exp: number
  jti: string
}

export function issueAdminSession(): string | null {
  const secret = getSessionSecret()
  if (!secret) return null
  const now = Math.floor(Date.now() / 1000)
  const payload = Buffer.from(
    JSON.stringify({
      iat: now,
      exp: now + SESSION_TTL_SECONDS,
      jti: crypto.randomUUID(),
    }),
  ).toString("base64url")
  return `${payload}.${signSessionPayload(payload, secret)}`
}

function parseSessionToken(token: string): SessionPayload | null {
  const secret = getSessionSecret()
  if (!secret) return null
  const parts = token.split(".")
  if (parts.length !== 2) return null
  const [payload, signature] = parts
  if (!payload || !signature) return null
  const expected = signSessionPayload(payload, secret)
  const providedBuffer = Buffer.from(signature)
  const expectedBuffer = Buffer.from(expected)
  if (providedBuffer.length !== expectedBuffer.length) return null
  if (!crypto.timingSafeEqual(providedBuffer, expectedBuffer)) return null
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      iat?: unknown
      exp?: unknown
      jti?: unknown
    }
    const now = Math.floor(Date.now() / 1000)
    if (
      typeof parsed.exp !== "number" ||
      typeof parsed.iat !== "number" ||
      typeof parsed.jti !== "string" ||
      !parsed.jti
    ) {
      return null
    }
    if (parsed.exp <= now) return null
    if (parsed.iat > now + 60) return null
    return { iat: parsed.iat, exp: parsed.exp, jti: parsed.jti }
  } catch {
    return null
  }
}

function revokedSessionKey(jti: string): string {
  return `admin:session:revoked:${jti}`
}

function getCookie(req: ApiRequest, name: string): string | null {
  const header = req.headers["cookie"]
  const raw = Array.isArray(header) ? header.join("; ") : header
  if (!raw) return null
  for (const part of raw.split(";")) {
    const index = part.indexOf("=")
    if (index === -1) continue
    if (part.slice(0, index).trim() !== name) continue
    try {
      return decodeURIComponent(part.slice(index + 1).trim())
    } catch {
      return null
    }
  }
  return null
}

function isSecureRequest(req: ApiRequest): boolean {
  if (process.env.VERCEL_ENV === "production") return true
  if (process.env.NODE_ENV === "production") return true
  const proto = req.headers["x-forwarded-proto"]
  return (Array.isArray(proto) ? proto[0] : proto) === "https"
}

export function adminDisabledOnPreview(): boolean {
  return (
    process.env.VERCEL_ENV === "preview" &&
    process.env.ALLOW_PREVIEW_ADMIN !== "1"
  )
}

export async function verifyAuth(req: ApiRequest): Promise<boolean> {
  const token = getCookie(req, SESSION_COOKIE)
  if (!token) return false
  const payload = parseSessionToken(token)
  if (!payload) return false

  if (!adminRedis) return true
  try {
    const revoked = await adminRedis.get(revokedSessionKey(payload.jti))
    return !revoked
  } catch (err) {
    console.error("[admin-session] revocation check failed", err)
    return false
  }
}

export async function revokeSession(req: ApiRequest): Promise<void> {
  const token = getCookie(req, SESSION_COOKIE)
  if (!token) return
  const payload = parseSessionToken(token)
  if (!payload || !adminRedis) return
  const now = Math.floor(Date.now() / 1000)
  const ttl = Math.max(1, payload.exp - now)
  try {
    await adminRedis.set(revokedSessionKey(payload.jti), "1", { ex: ttl })
  } catch (err) {
    console.error("[admin-session] failed to revoke session", err)
  }
}

export function sessionCookie(req: ApiRequest): string | null {
  const token = issueAdminSession()
  if (!token) return null
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/api",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ]
  if (isSecureRequest(req)) parts.push("Secure")
  return parts.join("; ")
}

export function clearSessionCookie(req: ApiRequest): string {
  const parts = [
    `${SESSION_COOKIE}=`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/api",
    "Max-Age=0",
  ]
  if (isSecureRequest(req)) parts.push("Secure")
  return parts.join("; ")
}

const redisUrl =
  process.env.ADMIN_KV_REST_API_URL ??
  process.env.MOSS_KV_REST_API_URL ??
  process.env.UPSTASH_REDIS_REST_URL
const redisToken =
  process.env.ADMIN_KV_REST_API_TOKEN ??
  process.env.MOSS_KV_REST_API_TOKEN ??
  process.env.UPSTASH_REDIS_REST_TOKEN

// Dedicated admin client when configured; otherwise falls back to the legacy
// shared binding. Admin failures are handled locally as 503, and release cache
// failures fail open to GitHub, so one workload cannot block the other.
export const adminRedis =
  redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null

const releaseRedisUrl =
  process.env.RELEASES_KV_REST_API_URL ??
  process.env.MOSS_KV_REST_API_URL ??
  process.env.UPSTASH_REDIS_REST_URL
const releaseRedisToken =
  process.env.RELEASES_KV_REST_API_TOKEN ??
  process.env.MOSS_KV_REST_API_TOKEN ??
  process.env.UPSTASH_REDIS_REST_TOKEN

export const releaseRedis =
  releaseRedisUrl && releaseRedisToken
    ? new Redis({ url: releaseRedisUrl, token: releaseRedisToken })
    : null

function validIp(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const bracketed = /^\[([^\]]+)\](?::\d+)?$/.exec(trimmed)
  if (bracketed && isIP(bracketed[1])) return bracketed[1]
  if (isIP(trimmed)) return trimmed
  const ipv4WithPort = /^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/.exec(trimmed)
  if (ipv4WithPort && isIP(ipv4WithPort[1]) === 4) return ipv4WithPort[1]
  return null
}

export function getClientIp(req: ApiRequest): string {
  // Prefer platform-injected headers; when falling back to X-Forwarded-For,
  // only trust the last hop appended by the nearest proxy and validate the IP.
  const candidates = [
    "x-vercel-forwarded-for",
    "x-real-ip",
  ]
  for (const name of candidates) {
    const value = req.headers[name]
    const raw = Array.isArray(value) ? value[value.length - 1] : value
    if (!raw) continue
    const entries = raw.split(",").map((entry) => entry.trim()).filter(Boolean)
    const last = validIp(entries[entries.length - 1] ?? "")
    if (last) return last
  }
  const fwd = req.headers["x-forwarded-for"]
  const raw = Array.isArray(fwd) ? fwd[fwd.length - 1] : fwd
  if (raw) {
    const entries = raw.split(",").map((entry) => entry.trim()).filter(Boolean)
    const last = validIp(entries[entries.length - 1] ?? "")
    if (last) return last
  }
  return "unknown"
}

const RATE_LIMIT_CHECK_SCRIPT = `
local lock = redis.call('GET', KEYS[1])
if lock then
  local ttl = redis.call('TTL', KEYS[1])
  if ttl < 1 then ttl = 60 end
  return {1, ttl}
end
local fails = tonumber(redis.call('GET', KEYS[2]) or '0')
if fails >= ${RATE_LIMIT_FAIL_THRESHOLD} then
  local ttl = redis.call('TTL', KEYS[2])
  if ttl < 1 then ttl = 60 end
  return {1, ttl}
end
return {0, 0}
`

const RATE_LIMIT_FAILURE_SCRIPT = `
local fails = redis.call('INCR', KEYS[2])
if fails == 1 then
  redis.call('EXPIRE', KEYS[2], ${RATE_LIMIT_WINDOW_SECONDS})
end
if fails >= ${RATE_LIMIT_LOCK_THRESHOLD} then
  redis.call('SET', KEYS[1], '1', 'EX', ${RATE_LIMIT_LOCK_SECONDS})
end
return fails
`

export async function checkRateLimit(
  ip: string,
): Promise<{ blocked: boolean; retryAfter: number }> {
  if (!adminRedis) return { blocked: false, retryAfter: 0 }

  const result = await adminRedis.eval<[], [number, number]>(
    RATE_LIMIT_CHECK_SCRIPT,
    [`ratelimit:lock:admin:${ip}`, `ratelimit:fail:admin:${ip}`],
    [],
  )
  const blocked = Array.isArray(result) && Number(result[0]) === 1
  const retryAfter = Array.isArray(result) ? Number(result[1]) : 0
  return { blocked, retryAfter: retryAfter > 0 ? retryAfter : 60 }
}

export async function recordFailure(ip: string): Promise<void> {
  if (!adminRedis) return
  await adminRedis.eval<[], number>(
    RATE_LIMIT_FAILURE_SCRIPT,
    [`ratelimit:lock:admin:${ip}`, `ratelimit:fail:admin:${ip}`],
    [],
  )
}

export async function recordSuccess(ip: string): Promise<void> {
  if (!adminRedis) return
  await adminRedis.del(`ratelimit:fail:admin:${ip}`)
}

export async function enforceAdminRateLimit(
  req: ApiRequest,
  res: ApiResponse,
): Promise<{ ok: true; ip: string } | { ok: false }> {
  if (adminDisabledOnPreview()) {
    res.status(404).json({ error: "Not found" })
    return { ok: false }
  }
  const ip = getClientIp(req)
  try {
    const { blocked, retryAfter } = await checkRateLimit(ip)
    if (blocked) {
      res.setHeader("Retry-After", String(retryAfter))
      res.status(429).json({ error: "Too many attempts. Try again later." })
      return { ok: false }
    }
    return { ok: true, ip }
  } catch (err) {
    console.error("[admin-rate-limit]", err)
    res.setHeader("Retry-After", "60")
    res.status(503).json({ error: "Admin temporarily unavailable. Try again later." })
    return { ok: false }
  }
}

export async function recordAdminAuthFailure(ip: string): Promise<void> {
  try {
    await recordFailure(ip)
  } catch (err) {
    console.error("[admin-rate-limit] failed to record failure", err)
  }
}

export async function recordAdminAuthSuccess(ip: string): Promise<void> {
  try {
    await recordSuccess(ip)
  } catch (err) {
    console.error("[admin-rate-limit] failed to reset counter", err)
  }
}

// ponytail: permissive schema — swap for generated types when columns need checking
type Database = {
  public: {
    Tables: {
      announcements: {
        Row: { id: string } & Record<string, unknown>
        Insert: Record<string, unknown>
        Update: Record<string, unknown>
        Relationships: []
      }
      admin_audit: {
        Row: Record<string, unknown>
        Insert: Record<string, unknown>
        Update: Record<string, unknown>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

let _supabaseAdmin: ReturnType<typeof createClient<Database>> | null = null

export function getSupabaseAdmin() {
  if (!_supabaseAdmin) {
    const url = process.env.VITE_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SECRET_KEY
    if (!url || !serviceKey) throw new Error("Missing Supabase env vars")
    _supabaseAdmin = createClient<Database>(url, serviceKey, {
      auth: { persistSession: false },
    })
  }
  return _supabaseAdmin
}

export async function logAdminAudit(
  action: string,
  targetId: string | null,
  detail?: Record<string, unknown>,
): Promise<void> {
  try {
    const supabase = getSupabaseAdmin()
    const { error } = await supabase.from("admin_audit").insert({
      action,
      target_id: targetId,
      detail: detail ?? null,
    })
    if (error) console.error("[admin-audit]", error)
  } catch (err) {
    console.error("[admin-audit]", err)
  }
}
