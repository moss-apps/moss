import { releaseRedis, type ApiRequest, type ApiResponse } from "./_shared.js"

const REPOS = {
  Latch: "moss-apps/Latch",
  Flick: "moss-apps/Flick",
} as const

type Repo = keyof typeof REPOS

const NIGHTLY_TAG = "canary"
const CACHE_TTL_SECONDS = 30 * 60
const CACHE_HEADER = "public, max-age=300, s-maxage=1800"
const GITHUB_TIMEOUT_MS = 8000

interface PublicReleaseAsset {
  id: number
  name: string
  download_count: number
  created_at: string
  size?: number
  browser_download_url?: string
}

export interface PublicRelease {
  id: number
  tag_name: string
  name: string | null
  body: string | null
  published_at: string
  prerelease: boolean
  draft: false
  html_url: string
  author: {
    login: string
    avatar_url: string
    html_url: string
  }
  assets: PublicReleaseAsset[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function text(value: unknown, maxLength: number): string | null {
  return typeof value === "string" ? value.slice(0, maxLength) : null
}

function httpsUrl(value: unknown, allowedHosts?: string[]): string | null {
  if (typeof value !== "string" || value.length > 2048) return null
  try {
    const url = new URL(value)
    if (url.protocol !== "https:") return null
    if (allowedHosts && !allowedHosts.includes(url.hostname)) return null
    return url.toString()
  } catch {
    return null
  }
}

function finiteNonNegative(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null
}

function projectAsset(raw: unknown): PublicReleaseAsset | null {
  if (!isRecord(raw)) return null
  const id = finiteNonNegative(raw.id)
  const name = text(raw.name, 255)
  const downloadCount = finiteNonNegative(raw.download_count)
  const createdAt = text(raw.created_at, 64)
  if (id === null || !name || downloadCount === null || !createdAt) return null

  const asset: PublicReleaseAsset = {
    id,
    name,
    download_count: downloadCount,
    created_at: createdAt,
  }
  const size = finiteNonNegative(raw.size)
  if (size !== null) asset.size = size
  const downloadUrl = httpsUrl(raw.browser_download_url, ["github.com"])
  if (downloadUrl) asset.browser_download_url = downloadUrl
  return asset
}

function isNightly(repo: Repo, tagName: string): boolean {
  return repo === "Flick" && tagName.toLowerCase() === NIGHTLY_TAG
}

export function projectReleases(data: unknown): PublicRelease[] | null {
  if (!Array.isArray(data)) return null
  const projected: PublicRelease[] = []
  for (const raw of data) {
    if (!isRecord(raw) || raw.draft === true) continue
    const id = finiteNonNegative(raw.id)
    const tagName = text(raw.tag_name, 128)
    const publishedAt = text(raw.published_at, 64)
    const htmlUrl = httpsUrl(raw.html_url, ["github.com"])
    if (id === null || !tagName || !publishedAt || !htmlUrl) continue
    if (Number.isNaN(Date.parse(publishedAt))) continue

    const authorRaw = isRecord(raw.author) ? raw.author : {}
    const login = text(authorRaw.login, 100) ?? "github-actions[bot]"
    const avatarUrl =
      httpsUrl(authorRaw.avatar_url, ["avatars.githubusercontent.com"]) ?? ""
    const authorUrl =
      httpsUrl(authorRaw.html_url, ["github.com"]) ??
      `https://github.com/${encodeURIComponent(login)}`

    const assets = Array.isArray(raw.assets)
      ? raw.assets
          .map(projectAsset)
          .filter((asset): asset is PublicReleaseAsset => asset !== null)
      : []

    projected.push({
      id,
      tag_name: tagName,
      name: typeof raw.name === "string" ? raw.name.slice(0, 300) : null,
      body: typeof raw.body === "string" ? raw.body.slice(0, 200_000) : null,
      published_at: publishedAt,
      prerelease: raw.prerelease === true,
      draft: false,
      html_url: htmlUrl,
      author: { login, avatar_url: avatarUrl, html_url: authorUrl },
      assets,
    })
  }
  return projected
}

export function filterResponse(
  data: unknown,
  latest: boolean,
  channel: "nightly" | "regular" | null,
  repo: Repo,
): PublicRelease[] | PublicRelease | null {
  const publicReleases = projectReleases(data) ?? []

  if (latest) {
    const regular = publicReleases
      .filter((release) => !isNightly(repo, release.tag_name))
      .sort(
        (a, b) =>
          new Date(b.published_at).getTime() -
          new Date(a.published_at).getTime(),
      )
    return regular[0] ?? null
  }

  if (channel === "nightly") {
    return publicReleases.filter((release) => isNightly(repo, release.tag_name))
  }
  if (channel === "regular") {
    return publicReleases.filter((release) => !isNightly(repo, release.tag_name))
  }
  return publicReleases
}

async function readCache(cacheKey: string): Promise<PublicRelease[] | null> {
  if (!releaseRedis) return null
  try {
    const cached = await releaseRedis.get(cacheKey)
    if (!cached) return null
    const parsed = typeof cached === "string" ? JSON.parse(cached) : cached
    return projectReleases(parsed)
  } catch (err) {
    console.error("[releases-cache] read failed", err)
    return null
  }
}

async function writeCache(cacheKey: string, releases: PublicRelease[]): Promise<void> {
  if (!releaseRedis) return
  try {
    await releaseRedis.set(cacheKey, releases, { ex: CACHE_TTL_SECONDS })
  } catch (err) {
    console.error("[releases-cache] write failed", err)
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const method = req.method?.toUpperCase()
  if (method !== "GET" && method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD")
    res.status(405).json({ error: "Method not allowed" })
    return res
  }

  const repo = typeof req.query.repo === "string" ? req.query.repo : ""
  if (!Object.hasOwn(REPOS, repo)) {
    return res.status(400).json({ error: "Unknown repo" })
  }
  const repoName = repo as Repo
  const slug = REPOS[repoName]

  const latest = req.query.latest === "1"
  const channel =
    req.query.channel === "nightly" || req.query.channel === "regular"
      ? req.query.channel
      : null
  const cacheKey = `github:releases:v2:${latest ? "latest" : "list"}:${repoName}`

  const cached = await readCache(cacheKey)
  if (cached) {
    res.setHeader("cache-control", CACHE_HEADER)
    if (method === "HEAD") return res.status(200).end()
    return res.status(200).json(filterResponse(cached, latest, channel, repoName))
  }

  const path = latest
    ? `/repos/${slug}/releases?per_page=30`
    : `/repos/${slug}/releases?per_page=100`
  const token = process.env.GITHUB_TOKEN

  let ghRes: Response
  try {
    ghRes = await fetch(`https://api.github.com${path}`, {
      headers: {
        accept: "application/vnd.github+json",
        "user-agent": "moss-site",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
    })
  } catch {
    return res.status(502).json({ error: "GitHub is unreachable" })
  }

  if (!ghRes.ok) {
    return res.status(502).json({ error: `GitHub request failed (${ghRes.status})` })
  }

  let raw: unknown
  try {
    raw = await ghRes.json()
  } catch {
    return res.status(502).json({ error: "GitHub returned an invalid response" })
  }

  const projected = projectReleases(raw)
  if (!projected) {
    return res.status(502).json({ error: "GitHub returned an invalid response" })
  }

  await writeCache(cacheKey, projected)
  res.setHeader("cache-control", CACHE_HEADER)
  if (method === "HEAD") return res.status(200).end()
  return res.status(200).json(filterResponse(projected, latest, channel, repoName))
}
