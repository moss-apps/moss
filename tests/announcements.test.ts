import { describe, expect, it } from "vitest"
import { announcementReadUrl } from "@/hooks/useAnnouncements"
import {
  attachmentUrl,
  excerpt,
  getTagMeta,
  parseAnnouncement,
  parseAnnouncementList,
} from "@/lib/announcements"

describe("announcementReadUrl", () => {
  const BASE = "https://db.example.co"

  it("always filters to published rows", () => {
    for (const id of ["all", "latest", "some-uuid"] as const) {
      expect(announcementReadUrl(BASE, id)).toContain("published=eq.true")
    }
  })

  it("scopes a single announcement by id", () => {
    expect(announcementReadUrl(BASE, "some-uuid")).toContain("id=eq.some-uuid")
  })

  it("url-encodes the id rather than treating it as raw", () => {
    expect(announcementReadUrl(BASE, "a b")).toContain("id=eq.a%20b")
  })
})

describe("excerpt", () => {
  it("strips headings, bold, and links to plain text", () => {
    expect(excerpt("## Heading\n\nSome **bold** text.", 100)).toBe(
      "Heading Some bold text.",
    )
  })

  it("truncates long text with an ellipsis", () => {
    expect(excerpt("Some **bold** text and a [link](https://x.co) here.", 30)).toBe(
      "Some bold text and a link here…",
    )
  })

  it("returns the full text when under the limit", () => {
    expect(excerpt("short body", 100)).toBe("short body")
  })
})

describe("announcement parsing and helpers", () => {
  const valid = {
    id: "11111111-1111-4111-8111-111111111111",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    title: "Update",
    date: "2026-01-01T00:00:00Z",
    body: "Body",
    tag: "release",
    app: "flick",
    pinned: false,
    published: true,
    attachments: [
      {
        path: "11111111-1111-4111-8111-111111111111/file.png",
        url: "https://example.supabase.co/storage/v1/object/public/announcements/file.png",
        name: "file.png",
        type: "image/png",
        size: 12,
        kind: "image",
      },
    ],
  }

  it("drops malformed rows instead of exposing unexpected tags or shapes", () => {
    expect(parseAnnouncement(valid)?.title).toBe("Update")
    expect(parseAnnouncement({ ...valid, tag: "unknown" })).toBeNull()
    expect(parseAnnouncement({ ...valid, attachments: "nope" })).toBeNull()
    expect(parseAnnouncementList([valid, null, { ...valid, app: "evil" }])).toHaveLength(1)
    expect(parseAnnouncementList({ nope: true })).toEqual([])
  })

  it("falls back safely for unknown tag metadata", () => {
    expect(getTagMeta("release").label).toBe("Release")
    expect(getTagMeta("not-a-tag")).toEqual(getTagMeta("general"))
  })

  it("routes attachments through the access-checked proxy", () => {
    expect(attachmentUrl({ path: valid.attachments[0].path })).toBe(
      "/api/attachments?path=11111111-1111-4111-8111-111111111111%2Ffile.png",
    )
    expect(attachmentUrl({ path: valid.attachments[0].path }, true)).toContain(
      "download=1",
    )
  })
})