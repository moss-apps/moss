import type { GitHubRepo } from "@/lib/github"
import { useGitHubReleases } from "@/hooks/useGitHubReleases"

/**
 * Latest regular release. The GitHub /releases/latest endpoint ignores
 * prereleases, so it misses Flick and Latch's beta releases.
 */
export function useGitHubRelease(repo: GitHubRepo) {
  const { latestRegular, isLoading, error } = useGitHubReleases(repo)

  return {
    version: latestRegular?.tag_name ?? null,
    release: latestRegular,
    isLoading,
    error,
  }
}
