import {
  adminDisabledOnPreview,
  clearSessionCookie,
  enforceAdminRateLimit,
  logAdminAudit,
  recordAdminAuthFailure,
  recordAdminAuthSuccess,
  revokeSession,
  sessionCookie,
  setAdminResponseHeaders,
  verifyAuth,
  verifyPassword,
  type ApiRequest,
  type ApiResponse,
} from "../_shared.js"

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setAdminResponseHeaders(res)
  if (adminDisabledOnPreview()) return res.status(404).json({ error: "Not found" })
  const method = req.method?.toUpperCase()

  if (method === "GET") {
    if (!(await verifyAuth(req))) {
      return res.status(401).json({ error: "Unauthorized" })
    }
    return res.status(200).json({ ok: true })
  }

  if (method === "DELETE") {
    await revokeSession(req)
    res.setHeader("Set-Cookie", clearSessionCookie(req))
    return res.status(204).end()
  }

  if (method !== "POST") {
    res.setHeader("Allow", "GET, POST, DELETE")
    return res.status(405).json({ error: "Method not allowed" })
  }

  const limited = await enforceAdminRateLimit(req, res)
  if (!limited.ok) return res

  if (!verifyPassword(req)) {
    await recordAdminAuthFailure(limited.ip)
    return res.status(401).json({ error: "Invalid password" })
  }

  const cookie = sessionCookie(req)
  if (!cookie) {
    return res.status(503).json({ error: "Admin authentication is not configured" })
  }

  await recordAdminAuthSuccess(limited.ip)
  res.setHeader("Set-Cookie", cookie)
  await logAdminAudit("login", null)
  return res.status(200).json({ ok: true })
}
