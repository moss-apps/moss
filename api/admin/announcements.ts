import { z } from "zod"
import {
  ATTACHMENTS_BUCKET,
  ATTACHMENT_PATH_RE,
  announcementSchema,
  announcementUpdateSchema,
  bindAttachments,
  enforceAdminRateLimit,
  getSupabaseAdmin,
  logAdminAudit,
  recordAdminAuthFailure,
  recordAdminAuthSuccess,
  setAdminResponseHeaders,
  verifyAuth,
  type ApiRequest,
  type ApiResponse,
} from "../_shared.js"

const idSchema = z.string().uuid()

function pathsFromAttachments(id: string, value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const paths: string[] = []
  for (const item of value) {
    const path = (item as { path?: unknown } | null)?.path
    if (
      typeof path === "string" &&
      ATTACHMENT_PATH_RE.test(path) &&
      path.startsWith(`${id}/`)
    ) {
      paths.push(path)
    }
  }
  return paths
}

async function removeAttachmentPaths(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  paths: string[],
): Promise<string[]> {
  if (paths.length === 0) return []
  const errors: string[] = []
  try {
    const { data, error } = await supabase.storage
      .from(ATTACHMENTS_BUCKET)
      .remove(paths)
    if (error) {
      errors.push(error.message)
    } else if (Array.isArray(data) && data.length < paths.length) {
      errors.push(`Removed ${data.length} of ${paths.length} attachment objects`)
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : "Attachment cleanup failed")
  }
  if (errors.length > 0) console.error("[announcement-cleanup]", errors)
  return errors
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setAdminResponseHeaders(res)
  const method = req.method?.toUpperCase()
  if (!method || !["GET", "POST", "PATCH", "DELETE"].includes(method)) {
    res.setHeader("Allow", "GET, POST, PATCH, DELETE")
    return res.status(405).json({ error: "Method not allowed" })
  }

  const limited = await enforceAdminRateLimit(req, res)
  if (!limited.ok) return

  if (!(await verifyAuth(req))) {
    await recordAdminAuthFailure(limited.ip)
    return res.status(401).json({ error: "Unauthorized" })
  }

  await recordAdminAuthSuccess(limited.ip)

  try {
    const supabase = getSupabaseAdmin()

    if (method === "GET") {
      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .order("date", { ascending: false })

      if (error) throw error
      return res.status(200).json(data)
    }

    if (method === "POST") {
      const parsed = announcementSchema.safeParse(req.body)
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues })
      }

      const bound = bindAttachments(parsed.data.id, parsed.data.attachments)
      if (!bound.ok) return res.status(400).json({ error: bound.error })

      const insert = { ...parsed.data, attachments: bound.attachments }
      const { data, error } = await supabase
        .from("announcements")
        .insert(insert)
        .select()
        .single()

      if (error) throw error

      await logAdminAudit("create", data.id, {
        fields: Object.keys(insert),
      })

      return res.status(201).json(data)
    }

    if (method === "PATCH") {
      const rawId = req.query.id
      const idResult = idSchema.safeParse(rawId)
      if (!idResult.success) return res.status(400).json({ error: "Missing or invalid id" })
      const id = idResult.data

      const rawExpected = req.query.expectedUpdatedAt
      if (
        typeof rawExpected !== "string" ||
        !rawExpected ||
        Number.isNaN(Date.parse(rawExpected))
      ) {
        return res.status(400).json({ error: "Missing expectedUpdatedAt" })
      }

      const parsed = announcementUpdateSchema.safeParse(req.body)
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues })
      }
      if (Object.keys(parsed.data).length === 0) {
        return res.status(400).json({ error: "No changes supplied" })
      }

      const existing = await supabase
        .from("announcements")
        .select("id,attachments")
        .eq("id", id)
        .maybeSingle()
      if (existing.error) throw existing.error
      if (!existing.data) return res.status(404).json({ error: "Announcement not found" })

      const oldPaths = pathsFromAttachments(id, existing.data.attachments)
      const update: Record<string, unknown> = { ...parsed.data }
      let newPaths: string[] | null = null

      if (parsed.data.attachments) {
        const bound = bindAttachments(id, parsed.data.attachments)
        if (!bound.ok) return res.status(400).json({ error: bound.error })
        update.attachments = bound.attachments
        newPaths = bound.attachments.map((attachment) => attachment.path)
      }

      const query = supabase
        .from("announcements")
        .update(update)
        .eq("id", id)
        .eq("updated_at", rawExpected)
      const { data, error } = await query.select().maybeSingle()

      if (error) throw error
      if (!data) {
        return res.status(409).json({
          error: "Announcement changed since it was loaded. Reload and try again.",
        })
      }

      const removedPaths =
        newPaths === null ? [] : oldPaths.filter((path) => !newPaths.includes(path))
      const cleanupErrors = await removeAttachmentPaths(supabase, removedPaths)

      await logAdminAudit("update", id, {
        fields: Object.keys(update),
        ...(removedPaths.length > 0 ? { removedAttachments: removedPaths.length } : {}),
        ...(cleanupErrors.length > 0 ? { cleanupErrors } : {}),
      })

      return res.status(200).json(data)
    }

    // DELETE
    const rawId = req.query.id
    const idResult = idSchema.safeParse(rawId)
    if (!idResult.success) return res.status(400).json({ error: "Missing or invalid id" })
    const id = idResult.data

    const existing = await supabase
      .from("announcements")
      .select("id,attachments")
      .eq("id", id)
      .maybeSingle()
    if (existing.error) throw existing.error
    if (!existing.data) return res.status(404).json({ error: "Announcement not found" })

    const paths = pathsFromAttachments(id, existing.data.attachments)
    const { data: deleted, error } = await supabase
      .from("announcements")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle()
    if (error) throw error
    if (!deleted) return res.status(404).json({ error: "Announcement not found" })

    const cleanupErrors = await removeAttachmentPaths(supabase, paths)

    // The row no longer exists, so keep target_id null and preserve the id in detail.
    await logAdminAudit("delete", null, {
      announcementId: id,
      removedAttachments: paths.length,
      ...(cleanupErrors.length > 0 ? { cleanupErrors } : {}),
    })

    return res.status(204).end()
  } catch (err) {
    console.error("[admin-announcements]", err)
    return res.status(500).json({ error: "Internal server error" })
  }
}
