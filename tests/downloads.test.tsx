import { beforeEach, describe, expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router"
import { Downloads } from "@/pages/Downloads"
import { useGitHubReleases } from "@/hooks/useGitHubReleases"
import type { GitHubRelease, GitHubReleaseAsset, GitHubRepo } from "@/lib/github"

vi.mock("@/hooks/useGitHubReleases", () => ({
  useGitHubReleases: vi.fn(),
}))

vi.mock("@/components/PlasmaWave", () => ({ PlasmaWave: () => null }))

function asset(name: string, downloadCount = 10): GitHubReleaseAsset {
  return {
    id: name.length,
    name,
    download_count: downloadCount,
    created_at: "2026-12-01T00:00:00Z",
  }
}

function makeRelease({
  repo,
  tag,
  name,
  assets = [],
  prerelease = /-(beta|alpha|rc)/i.test(tag),
  publishedAt = "2026-12-01T00:00:00Z",
}: {
  repo: GitHubRepo
  tag: string
  name?: string
  assets?: GitHubReleaseAsset[]
  prerelease?: boolean
  publishedAt?: string
}): GitHubRelease {
  return {
    id: tag.length + repo.length,
    tag_name: tag,
    name: name ?? `Release ${tag}`,
    body: "",
    published_at: publishedAt,
    prerelease,
    draft: false,
    html_url: `https://github.com/moss-apps/${repo}/releases/tag/${tag}`,
    author: {
      login: "moss",
      avatar_url: "",
      html_url: "https://github.com/moss-apps",
    },
    assets,
  }
}

const latchRelease = makeRelease({
  repo: "Latch",
  tag: "0.19.1-beta.2",
  assets: [
    asset("latch_0.19.1-beta.2_official.apk"),
    asset("latch_0.19.1-beta.2_official.apk.sha1"),
    asset("latchd-linux-amd64"),
    asset("latchd-linux-arm64"),
    asset("latchd-windows-amd64.exe"),
    asset("SHA256SUMS"),
  ],
})

const flickRelease = makeRelease({
  repo: "Flick",
  tag: "0.24.0-beta.1",
  assets: [
    asset("flick_0.24.0-beta.1-release-official-full.apk", 25),
    asset("flick_0.24.0-beta.1-release-official-full.apk.sha1"),
  ],
})

const flickNightly = makeRelease({
  repo: "Flick",
  tag: "canary",
  name: "Flick Nightly",
  prerelease: false,
  assets: [
    asset("flick-nightly-arm64.apk", 999999),
    asset("SHA256SUMS"),
    asset("post.png"),
  ],
})

function emptyResult(isLoading = false, error: Error | undefined = undefined) {
  return {
    releases: [],
    regularReleases: [],
    nightlyReleases: [],
    latestRegular: null,
    latestNightly: null,
    isLoading,
    error,
  }
}

function resultFor(repo: GitHubRepo, releases: GitHubRelease[], isLoading = false) {
  const regular = releases.filter((item) =>
    repo === "Flick" ? item.tag_name !== "canary" : true,
  )
  const nightly = releases.filter((item) =>
    repo === "Flick" ? item.tag_name === "canary" : false,
  )
  return {
    releases,
    regularReleases: regular,
    nightlyReleases: nightly,
    latestRegular: regular[0] ?? null,
    latestNightly: nightly[0] ?? null,
    isLoading,
    error: undefined,
  }
}

function mockReleases({
  latch = [],
  flick = [],
  isLoading = false,
  error,
}: {
  latch?: GitHubRelease[]
  flick?: GitHubRelease[]
  isLoading?: boolean
  error?: Error
} = {}) {
  vi.mocked(useGitHubReleases).mockImplementation((repo: GitHubRepo) => {
    if (error) {
      const result = emptyResult(isLoading, error)
      return repo === "Latch"
        ? { ...result, releases: latch }
        : { ...result, releases: flick }
    }
    return repo === "Latch"
      ? resultFor("Latch", latch, isLoading)
      : resultFor("Flick", flick, isLoading)
  })
}

function renderDownloads() {
  const container = document.createElement("div")
  container.innerHTML = renderToStaticMarkup(
    <MemoryRouter>
      <Downloads />
    </MemoryRouter>,
  )
  return container
}

function hrefs(container: Element) {
  return [...container.querySelectorAll("a")].map((link) => link.getAttribute("href"))
}

function section(container: Element, slug: "latch" | "flick") {
  return container.querySelector(`[aria-labelledby="${slug}-download-title"]`)!
}

describe("Downloads", () => {
  beforeEach(() => {
    vi.mocked(useGitHubReleases).mockReset()
  })

  it("lists assets from the latest regular releases and keeps Nightly secondary", () => {
    mockReleases({ latch: [latchRelease], flick: [flickNightly, flickRelease] })
    const container = renderDownloads()

    const latch = section(container, "latch")
    expect(hrefs(latch)).toEqual([
      "https://github.com/moss-apps/Latch/releases/download/0.19.1-beta.2/latch_0.19.1-beta.2_official.apk",
      "https://play.google.com/store/apps/details?id=com.mossapps.locker",
      "https://github.com/moss-apps/Latch/releases/download/0.19.1-beta.2/latchd-linux-amd64",
      "https://github.com/moss-apps/Latch/releases/download/0.19.1-beta.2/latchd-linux-arm64",
      "https://github.com/moss-apps/Latch/releases/download/0.19.1-beta.2/latchd-windows-amd64.exe",
      "https://github.com/moss-apps/Latch/releases/tag/0.19.1-beta.2",
    ])
    expect(latch.querySelector('img[alt="Get it on Google Play"]')).not.toBeNull()
    expect(latch.textContent).toContain("0.19.1-beta.2")
    expect(latch.textContent).toContain("Beta")
    expect(latch.textContent).toContain("Mobile app")
    expect(latch.textContent).toContain("Desktop companion")
    expect(latch.textContent).toContain("Linux · x64")
    expect(latch.textContent).toContain("Windows · x64")

    const flick = section(container, "flick")
    expect(hrefs(flick)).toEqual([
      "https://github.com/moss-apps/Flick/releases/download/0.24.0-beta.1/flick_0.24.0-beta.1-release-official-full.apk",
      "https://play.google.com/store/apps/details?id=com.mossapps.flick",
      "https://github.com/moss-apps/Flick/releases/tag/0.24.0-beta.1",
    ])

    const nightly = container.querySelector('[aria-labelledby="flick-nightly-title"]')!
    expect(hrefs(nightly)).toEqual([
      "https://github.com/moss-apps/Flick/releases/download/canary/flick-nightly-arm64.apk",
      "https://github.com/moss-apps/Flick/releases/tag/canary",
    ])
    expect(nightly.textContent).toContain("Flick Nightly")
    expect(nightly.textContent).toContain("ARM64")
    expect(nightly.textContent).toContain("com.mossapps.flick.canary")
    expect(nightly.textContent).toContain("Flick Nightly")
  })

  it("excludes Nightly downloads from release stats", () => {
    mockReleases({ latch: [latchRelease], flick: [flickNightly, flickRelease] })
    const container = renderDownloads()
    const text = container.textContent?.replace(/\s+/g, " ") ?? ""

    expect(text).toContain("Nightly builds are not included")
    expect(text).toContain("95 total")
    expect(text).not.toContain("999999")
    expect(text).not.toContain("999,999")
  })

  it.each([
    { state: "loading", isLoading: true, error: undefined },
    { state: "empty", isLoading: false, error: undefined },
    { state: "failed", isLoading: false, error: new Error("GitHub unavailable") },
  ])("keeps download links available when releases are $state", ({ isLoading, error }) => {
    mockReleases({ isLoading, error })
    const container = renderDownloads()

    expect(hrefs(section(container, "latch"))).toEqual([
      "https://play.google.com/store/apps/details?id=com.mossapps.locker",
      "https://github.com/moss-apps/Latch/releases",
    ])
    expect(section(container, "latch").textContent).toContain(
      "Linux and Windows builds are listed with each release.",
    )

    expect(hrefs(section(container, "flick"))).toEqual([
      "https://play.google.com/store/apps/details?id=com.mossapps.flick",
      "https://github.com/moss-apps/Flick/releases",
      "https://www.flick-player.site/",
    ])

    const nightly = container.querySelector('[aria-labelledby="flick-nightly-title"]')!
    expect(hrefs(nightly)).toEqual([
      "https://github.com/moss-apps/Flick/releases/tag/canary",
    ])
    expect(container.innerHTML).not.toContain("0.18.0")
  })
})
