export type GitHubRepo = "Latch" | "Flick"

export interface GitHubReleaseAsset {
  id: number
  name: string
  download_count: number
  created_at: string
  size?: number
  browser_download_url?: string
}

export interface GitHubRelease {
  id: number
  tag_name: string
  name: string | null
  body: string | null
  published_at: string
  prerelease: boolean
  draft: boolean
  html_url: string
  author: {
    login: string
    avatar_url: string
    html_url: string
  }
  assets: GitHubReleaseAsset[]
}

export const releasesUrl = (repo: GitHubRepo) => `/api/releases?repo=${repo}`

export const latestReleaseUrl = (repo: GitHubRepo) => `/api/releases?repo=${repo}&latest=1`

export async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json() as Promise<T>
}
