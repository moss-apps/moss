import { afterEach, describe, expect, it, vi } from "vitest"
import {
  announcementSchema,
  announcementUpdateSchema,
  bindAttachments,
  clearSessionCookie,
  getClientIp,
  issueAdminSession,
  sessionCookie,
  verifyAuth,
  verifyPassword,
  type ApiRequest,
} from "../api/_shared"
import { filterResponse, projectReleases } from "../api/releases"

function request(overrides: Partial<ApiRequest> = {}): ApiRequest {
  return {
    method: "GET",
    headers: {},
    body: undefined,
    query: {},
    ...overrides,
  }
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe("announcement schemas", () => {
  it("keeps create defaults while PATCH never applies defaults to omitted fields", () => {
    const created = announcementSchema.parse({
      title: "Release",
      date: "2026-01-01T00:00:00Z",
      tag: "release",
      app: "flick",
    })
    expect(created).toMatchObject({
      body: "",
      pinned: false,
      published: false,
      attachments: [],
    })

    const patch = announcementUpdateSchema.parse({ published: false })
    expect(patch).toEqual({ published: false })
    expect("body" in patch).toBe(false)
    expect("pinned" in patch).toBe(false)
    expect(announcementUpdateSchema.safeParse({ id: "x", published: true }).success).toBe(false)
  })
})

describe("attachment binding", () => {
  it("only accepts paths under the announcement id and rewrites the URL to the proxy", () => {
    const id = "11111111-1111-4111-8111-111111111111"
    const attachment = {
      path: `${id}/123-abcd.png`,
      url: "https://example.supabase.co/storage/v1/object/public/announcements/x.png",
      name: "x.png",
      type: "image/png",
      size: 10,
      kind: "image" as const,
    }
    const ok = bindAttachments(id, [attachment])
    expect(ok.ok).toBe(true)
    if (ok.ok) {
      expect(ok.attachments[0].url).toBe(
        `/api/attachments?path=${encodeURIComponent(attachment.path)}`,
      )
    }
    expect(
      bindAttachments(id, [{ ...attachment, path: `22222222-2222-4222-8222-222222222222/x.png` }]).ok,
    ).toBe(false)
    expect(bindAttachments(undefined, [attachment]).ok).toBe(false)
  })
})

describe("admin session and auth helpers", () => {
  it("verifies passwords separately from cookie sessions", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "a-very-strong-admin-password")
    expect(verifyPassword(request({ headers: { authorization: "a-very-strong-admin-password" } }))).toBe(true)
    expect(verifyPassword(request({ headers: { authorization: "wrong" } }))).toBe(false)
    expect(await verifyAuth(request())).toBe(false)
  })

  it("issues an HttpOnly SameSite=Strict session cookie that verifies and expires", async () => {
    vi.useFakeTimers()
    vi.stubEnv("ADMIN_PASSWORD", "a-very-strong-admin-password")
    vi.stubEnv("VERCEL_ENV", "production")
    const cookie = sessionCookie(request())
    expect(cookie).toContain("moss_admin_session=")
    expect(cookie).toContain("HttpOnly")
    expect(cookie).toContain("SameSite=Strict")
    expect(cookie).toContain("Path=/api")
    expect(cookie).toContain("Max-Age=7200")
    expect(cookie).toContain("Secure")

    const token = cookie!.split(";")[0]
    expect(await verifyAuth(request({ headers: { cookie: token } }))).toBe(true)
    expect(await verifyAuth(request({ headers: { cookie: `${token}tampered` } }))).toBe(false)
    expect(await verifyAuth(request({ headers: { cookie: `${token.slice(0, -1)}x` } }))).toBe(false)

    vi.advanceTimersByTime(2 * 60 * 60 * 1000 + 1000)
    expect(await verifyAuth(request({ headers: { cookie: token } }))).toBe(false)
    expect(clearSessionCookie(request())).toContain("Max-Age=0")
    expect(issueAdminSession()).not.toBeNull()
    vi.stubEnv("ADMIN_PASSWORD", "short")
    expect(issueAdminSession()).toBeNull()
  })
})

describe("client IP extraction", () => {
  it("prefers platform headers and validates addresses", () => {
    expect(
      getClientIp(
        request({
          headers: {
            "x-vercel-forwarded-for": "not-an-ip",
            "x-real-ip": "198.51.100.7",
            "x-forwarded-for": "1.2.3.4",
          },
        }),
      ),
    ).toBe("198.51.100.7")
    expect(
      getClientIp(request({ headers: { "x-forwarded-for": "1.2.3.4, 198.51.100.9" } })),
    ).toBe("198.51.100.9")
    expect(getClientIp(request({ headers: { "x-forwarded-for": "attacker, nope" } }))).toBe(
      "unknown",
    )
  })
})

describe("release projection", () => {
  const rawRelease = {
    id: 1,
    tag_name: "v0.24.0-beta.1",
    name: "Flick",
    body: "Notes",
    published_at: "2026-01-02T00:00:00Z",
    prerelease: true,
    draft: false,
    html_url: "https://github.com/moss-apps/Flick/releases/tag/v0.24.0-beta.1",
    secret_internal_field: "must not leak",
    author: {
      login: "moss",
      avatar_url: "https://avatars.githubusercontent.com/u/1",
      html_url: "https://github.com/moss",
      extra: "drop me",
    },
    assets: [
      {
        id: 10,
        name: "flick.apk",
        download_count: 3,
        created_at: "2026-01-02T00:00:00Z",
        browser_download_url: "https://github.com/moss-apps/Flick/releases/download/v1/flick.apk",
        extra: "drop me",
      },
    ],
  }

  it("drops drafts, invalid rows, and non-allowlisted fields", () => {
    const projected = projectReleases([
      rawRelease,
      { ...rawRelease, id: 2, draft: true },
      { ...rawRelease, id: 3, html_url: "javascript:alert(1)" },
      null,
    ])
    expect(projected).toHaveLength(1)
    expect(projected![0]).not.toHaveProperty("secret_internal_field")
    expect(projected![0].author).not.toHaveProperty("extra")
    expect(projected![0].assets[0]).not.toHaveProperty("extra")
    expect(projectReleases({ not: "an array" })).toBeNull()
  })

  it("filters latest and channels against projected data", () => {
    const nightly = {
      ...rawRelease,
      id: 4,
      tag_name: "canary",
      published_at: "2026-01-03T00:00:00Z",
    }
    const all = projectReleases([rawRelease, nightly])!
    expect(filterResponse(all, true, null, "Flick")).toMatchObject({
      tag_name: "v0.24.0-beta.1",
    })
    expect(filterResponse(all, false, "nightly", "Flick")).toHaveLength(1)
    expect(filterResponse(all, false, "regular", "Flick")).toHaveLength(1)
    expect(filterResponse({ raw: true }, false, null, "Flick")).toEqual([])
  })
})
