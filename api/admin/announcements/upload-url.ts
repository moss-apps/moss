import crypto from "node:crypto"
import { z } from "zod"
import {
  ATTACHMENTS_BUCKET,
  MAX_ATTACHMENT_SIZE,
  attachmentProxyUrl,
  enforceAdminRateLimit,
  getSupabaseAdmin,
  kindFromMime,
  logAdminAudit,
  recordAdminAuthFailure,
  recordAdminAuthSuccess,
  setAdminResponseHeaders,
  verifyAuth,
  type ApiRequest,
  type ApiResponse,
} from "../../_shared.js"

const bodySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  type: z.string().min(1).max(255),
  size: z.number().int().nonnegative(),
})

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setAdminResponseHeaders(res)
  if (req.method?.toUpperCase() !== "POST") {
    res.setHeader("Allow", "POST")
    return res.status(405).json({ error: "Method not allowed" })
  }

  const limited = await enforceAdminRateLimit(req, res)
  if (!limited.ok) return

  if (!(await verifyAuth(req))) {
    await recordAdminAuthFailure(limited.ip)
    return res.status(401).json({ error: "Unauthorized" })
  }

  await recordAdminAuthSuccess(limited.ip)

  const parsed = bodySchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues })
  }
  const { id, name, type, size } = parsed.data

  if (size > MAX_ATTACHMENT_SIZE) {
    return res
      .status(413)
      .json({ error: `File exceeds ${MAX_ATTACHMENT_SIZE} byte limit` })
  }

  const kind = kindFromMime(type)
  const ext = name.includes(".")
    ? "." + name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12)
    : ""
  const path = `${id}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`

  try {
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase.storage
      .from(ATTACHMENTS_BUCKET)
      .createSignedUploadUrl(path)

    if (error || !data) throw error ?? new Error("No signed URL returned")

    await logAdminAudit("upload", null, {
      announcementId: id,
      path,
      name,
      type,
      size,
    })

    return res.status(200).json({
      path: data.path,
      signedUrl: data.signedUrl,
      publicUrl: attachmentProxyUrl(path),
      kind,
      name,
      type,
      size,
    })
  } catch (err) {
    console.error("[upload-url]", err)
    return res.status(500).json({ error: "Could not prepare upload" })
  }
}
