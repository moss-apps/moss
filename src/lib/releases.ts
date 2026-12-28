import type { GitHubRelease, GitHubReleaseAsset, GitHubRepo } from "@/lib/github"

/** Rolling development releases are identified by tag, not by GitHub's prerelease flag. */
export const NIGHTLY_TAGS: Partial<Record<GitHubRepo, string>> = {
  Flick: "canary",
}

export function isNightlyRelease(repo: GitHubRepo, release: GitHubRelease): boolean {
  const tag = NIGHTLY_TAGS[repo]
  return Boolean(tag && release.tag_name.toLowerCase() === tag.toLowerCase())
}

export function sortReleases(releases: GitHubRelease[]): GitHubRelease[] {
  return releases
    .filter((release) => !release.draft)
    .sort(
      (a, b) =>
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime(),
    )
}

export function splitReleases(repo: GitHubRepo, releases: GitHubRelease[]) {
  const regular: GitHubRelease[] = []
  const nightly: GitHubRelease[] = []

  for (const release of sortReleases(releases)) {
    if (isNightlyRelease(repo, release)) nightly.push(release)
    else regular.push(release)
  }

  return {
    regular,
    nightly,
    latestRegular: regular[0] ?? null,
    latestNightly: nightly[0] ?? null,
  }
}

export function assetDownloadUrl(release: GitHubRelease, name: string): string {
  const repo = release.html_url.match(/github\.com\/([^/]+\/[^/]+)\/releases/)?.[1]
  const base = repo
    ? `https://github.com/${repo}/releases/download`
    : "https://github.com/moss-apps/Flick/releases/download"
  return `${base}/${encodeURIComponent(release.tag_name)}/${encodeURIComponent(name)}`
}

export function getApkAssets(release: GitHubRelease): GitHubReleaseAsset[] {
  return release.assets.filter(
    (asset) => /\.apk$/i.test(asset.name) && !/\.sha(1|256)$/i.test(asset.name),
  )
}

export function getDesktopAssets(release: GitHubRelease): GitHubReleaseAsset[] {
  return release.assets.filter((asset) =>
    /^(latchd-linux-(amd64|arm64)|latchd-windows-amd64\.exe)$/i.test(asset.name),
  )
}

export function findAsset(
  release: GitHubRelease | null | undefined,
  pattern: RegExp,
): GitHubReleaseAsset | undefined {
  return release?.assets.find((asset) => pattern.test(asset.name))
}

export function assetLabel(name: string, nightly = false): string {
  if (nightly) {
    if (/arm64/i.test(name)) return "Android APK · ARM64"
    return "Android APK"
  }
  if (/linux-amd64/i.test(name)) return "Linux · x64"
  if (/linux-arm64/i.test(name)) return "Linux · ARM64"
  if (/windows-amd64\.exe/i.test(name)) return "Windows · x64"
  if (/\.apk$/i.test(name)) return "Android APK"
  return name
}
