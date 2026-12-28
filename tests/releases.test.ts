import { describe, expect, it } from "vitest"
import type { GitHubRelease, GitHubReleaseAsset } from "@/lib/github"
import {
  assetDownloadUrl,
  assetLabel,
  findAsset,
  getApkAssets,
  getDesktopAssets,
  isNightlyRelease,
  sortReleases,
  splitReleases,
} from "@/lib/releases"

function asset(name: string, downloadCount = 0): GitHubReleaseAsset {
  return {
    id: name.length,
    name,
    download_count: downloadCount,
    created_at: "2026-01-01T00:00:00Z",
  }
}

function release(overrides: Partial<GitHubRelease> = {}): GitHubRelease {
  return {
    id: 1,
    tag_name: "1.0.0",
    name: "Release",
    body: "",
    published_at: "2026-01-01T00:00:00Z",
    prerelease: false,
    draft: false,
    html_url: "https://github.com/moss-apps/Flick/releases/tag/1.0.0",
    author: {
      login: "moss",
      avatar_url: "",
      html_url: "https://github.com/moss",
    },
    assets: [],
    ...overrides,
  }
}

describe("nightly release classification", () => {
  it("identifies Flick canary by tag even though it is not a prerelease", () => {
    const canary = release({
      tag_name: "canary",
      name: "Flick Nightly",
      prerelease: false,
    })
    expect(isNightlyRelease("Flick", canary)).toBe(true)
    expect(isNightlyRelease("Flick", release({ tag_name: "CANARY", prerelease: true }))).toBe(true)
    expect(isNightlyRelease("Latch", canary)).toBe(false)
  })

  it("does not treat a versioned nightly tag or beta as the rolling channel", () => {
    expect(isNightlyRelease("Flick", release({ tag_name: "0.25.0-nightly.1" }))).toBe(false)
    expect(isNightlyRelease("Flick", release({ tag_name: "0.24.0-beta.1", prerelease: true }))).toBe(false)
  })
})

describe("splitReleases and sortReleases", () => {
  it("sorts by publication date, drops drafts and keeps nightly separate", () => {
    const regularOld = release({
      id: 1,
      tag_name: "1.0.0",
      published_at: "2026-01-01T00:00:00Z",
    })
    const regularNew = release({
      id: 2,
      tag_name: "1.1.0",
      published_at: "2026-03-01T00:00:00Z",
    })
    const canary = release({
      id: 3,
      tag_name: "canary",
      name: "Flick Nightly",
      published_at: "2026-04-01T00:00:00Z",
    })
    const draft = release({
      id: 4,
      tag_name: "2.0.0",
      published_at: "2026-05-01T00:00:00Z",
      draft: true,
    })

    const result = splitReleases("Flick", [regularOld, canary, regularNew, draft])

    expect(result.regular.map((item) => item.id)).toEqual([2, 1])
    expect(result.nightly.map((item) => item.id)).toEqual([3])
    expect(result.latestRegular?.id).toBe(2)
    expect(result.latestNightly?.id).toBe(3)
    expect(sortReleases([regularOld, draft, regularNew]).map((item) => item.id)).toEqual([2, 1])
  })

  it("returns null latest entries for empty input", () => {
    expect(splitReleases("Latch", [])).toEqual({
      regular: [],
      nightly: [],
      latestRegular: null,
      latestNightly: null,
    })
  })
})

describe("release assets", () => {
  it("builds encoded download URLs from the release repository", () => {
    const latch = release({
      tag_name: "0.19.1-beta.2",
      html_url: "https://github.com/moss-apps/Latch/releases/tag/0.19.1-beta.2",
    })
    expect(assetDownloadUrl(latch, "latchd-linux-amd64")).toBe(
      "https://github.com/moss-apps/Latch/releases/download/0.19.1-beta.2/latchd-linux-amd64",
    )

    const canary = release({
      tag_name: "canary",
      html_url: "https://github.com/moss-apps/Flick/releases/tag/canary",
    })
    expect(assetDownloadUrl(canary, "flick-nightly-arm64.apk")).toBe(
      "https://github.com/moss-apps/Flick/releases/download/canary/flick-nightly-arm64.apk",
    )
  })

  it("filters APK and desktop assets", () => {
    const item = release({
      assets: [
        asset("latch_1.0.0_official.apk"),
        asset("latch_1.0.0_official.apk.sha1"),
        asset("SHA256SUMS"),
        asset("latchd-linux-amd64"),
        asset("latchd-linux-arm64"),
        asset("latchd-windows-amd64.exe"),
        asset("post.png"),
      ],
    })

    expect(getApkAssets(item).map((entry) => entry.name)).toEqual([
      "latch_1.0.0_official.apk",
    ])
    expect(getDesktopAssets(item).map((entry) => entry.name)).toEqual([
      "latchd-linux-amd64",
      "latchd-linux-arm64",
      "latchd-windows-amd64.exe",
    ])
    expect(findAsset(item, /windows-amd64\.exe$/i)?.name).toBe(
      "latchd-windows-amd64.exe",
    )
    expect(findAsset(null, /apk$/i)).toBeUndefined()
  })

  it("labels release assets for people", () => {
    expect(assetLabel("latchd-linux-amd64")).toBe("Linux · x64")
    expect(assetLabel("latchd-linux-arm64")).toBe("Linux · ARM64")
    expect(assetLabel("latchd-windows-amd64.exe")).toBe("Windows · x64")
    expect(assetLabel("flick_1.0.0.apk")).toBe("Android APK")
    expect(assetLabel("flick-nightly-arm64.apk", true)).toBe("Android APK · ARM64")
  })
})
