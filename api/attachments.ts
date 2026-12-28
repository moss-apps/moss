import {
  ATTACHMENTS_BUCKET,
  ATTACHMENT_PATH_RE,
  adminDisabledOnPreview,
  getSupabaseAdmin,
  setAdminResponseHeaders,
  verifyAuth,
  type ApiRequest,
  type ApiResponse,
} from "./_shared.js"

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setAdminResponseHeaders(res)
  const method = req.method?.toUpperCase()
  if (method !== "GET" && method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD")
    return res.status(405).json({ error: "Method not allowed" })
  }

  const path = typeof req.query.path === "string" ? req.query.path : ""
  if (!path || !ATTACHMENT_PATH_RE.test(path)) {
    return res.status(404).json({ error: "Not found" })
  }

  try {
    const supabase = getSupabaseAdmin()
    const { data: published, error } = await supabase
      .from("announcements")
      .select("id")
      .eq("published", true)
      // JSONB containment: supabase-js treats a raw array as a Postgres array,
      // so pass the JSON string to produce the jsonb `cs` filter.
      .contains("attachments", JSON.stringify([{ path }]))
      .limit(1)
      .maybeSingle()
    if (error) throw error

    // Draft/removed attachments are visible only to an authenticated admin
    // (used for previews in the editor). Everyone else gets a signed URL only
    // when the attachment belongs to a currently published announcement.
    const allowed =
      Boolean(published) ||
      (!adminDisabledOnPreview() && (await verifyAuth(req)))
    if (!allowed) return res.status(404).json({ error: "Not found" })

    const download = req.query.download === "1" || req.query.download === "true"
    const { data, error: signError } = await supabase.storage
      .from(ATTACHMENTS_BUCKET)
      .createSignedUrl(path, 60, download ? { download: true } : undefined)
    if (signError || !data?.signedUrl) {
      throw signError ?? new Error("No signed URL returned")
    }

    res.setHeader("Location", data.signedUrl)
    res.status(302)
    if (method === "HEAD") return res.end()
    return res.end()
  } catch (err) {
    console.error("[attachments]", err)
    return res.status(404).json({ error: "Not found" })
  }
}
