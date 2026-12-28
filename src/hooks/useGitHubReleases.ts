import useSWR from "swr"
import { fetchJson, releasesUrl, type GitHubRelease, type GitHubRepo } from "@/lib/github"
import { splitReleases } from "@/lib/releases"

export type { GitHubRelease } from "@/lib/github"

export function useGitHubReleases(repo: GitHubRepo) {
  const { data, error, isLoading } = useSWR<GitHubRelease[]>(
    releasesUrl(repo),
    fetchJson<GitHubRelease[]>,
    {
      refreshInterval: 30 * 60 * 1000,
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      dedupingInterval: 60 * 1000,
    },
  )

  const { regular, nightly } = splitReleases(
    repo,
    Array.isArray(data) ? data : [],
  )

  return {
    /** All public releases, newest first, including Nightly builds. */
    releases: [...regular, ...nightly].sort(
      (a, b) =>
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime(),
    ),
    regularReleases: regular,
    nightlyReleases: nightly,
    latestRegular: regular[0] ?? null,
    latestNightly: nightly[0] ?? null,
    isLoading,
    error,
  }
}
