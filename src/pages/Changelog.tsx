import { useState, useMemo, useRef } from "react"
import { Link } from "react-router"
import { motion, AnimatePresence } from "framer-motion"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  ExternalLink,
  GitCommit,
  Loader2,
} from "lucide-react"
import { PlasmaWave } from "@/components/PlasmaWave"
import { useGitHubReleases, type GitHubRelease } from "@/hooks/useGitHubReleases"
import { isNightlyRelease, splitReleases } from "@/lib/releases"

const REPOS = ["Flick", "Latch"] as const
type Repo = (typeof REPOS)[number]
type Channel = "regular" | "nightly"

const REPO_META: Record<Repo, { label: string; githubUrl: string; logo: string }> = {
  Latch: {
    label: "Latch",
    githubUrl: "https://github.com/moss-apps/Latch/releases",
    logo: "/assets/logos/latch_logo.svg",
  },
  Flick: {
    label: "Flick",
    githubUrl: "https://github.com/moss-apps/Flick/releases",
    logo: "/assets/logos/flick_logo.svg",
  },
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

function formatDateShort(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "2-digit",
    month: "short",
    day: "numeric",
  })
}

function isBeta(release: GitHubRelease) {
  return release.prerelease || /-(beta|alpha|rc)/i.test(release.tag_name)
}

function VersionPill({
  release,
  repo,
  isSelected,
  isLatest,
  onClick,
  compact = false,
}: {
  release: GitHubRelease
  repo: Repo
  isSelected: boolean
  isLatest?: boolean
  onClick: () => void
  compact?: boolean
}) {
  const nightly = isNightlyRelease(repo, release)
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={`min-h-11 shrink-0 rounded-lg text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
        compact ? "max-w-44 px-3 py-2" : "w-full px-3 py-2.5"
      } ${
        isSelected
          ? "bg-white/[0.06] text-[#F5F5F5]"
          : "text-[#C5C5CA] hover:bg-white/[0.04] hover:text-[#F5F5F5]"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        {isSelected && (
          <span
            className="h-4 w-0.5 shrink-0 rounded-full bg-[var(--accent)]"
            aria-hidden="true"
          />
        )}
        <span className={`truncate font-mono ${compact ? "text-xs" : "text-sm"}`}>
          {release.tag_name}
        </span>
        {nightly && (
          <span className="shrink-0 text-[11px] text-amber-200/80">Nightly</span>
        )}
        {!nightly && isBeta(release) && (
          <span className="shrink-0 text-[11px] text-[#8A8A90]">Beta</span>
        )}
      </div>
      {!compact && (
        <div className="mt-1 flex items-center gap-2 pl-2.5 text-xs text-[#8A8A90]">
          <Calendar className="h-3 w-3" aria-hidden="true" />
          <span>{formatDateShort(release.published_at)}</span>
          {isLatest && <span className="ml-auto">Latest</span>}
        </div>
      )}
    </button>
  )
}

function VersionList({
  releases,
  repo,
  selectedTag,
  onSelect,
  latestTag,
}: {
  releases: GitHubRelease[]
  repo: Repo
  selectedTag: string | null
  onSelect: (tag: string) => void
  latestTag: string | null
}) {
  return (
    <div className="space-y-1">
      {releases.map((release) => (
        <VersionPill
          key={release.id}
          release={release}
          repo={repo}
          isSelected={release.tag_name === selectedTag}
          isLatest={release.tag_name === latestTag}
          onClick={() => onSelect(release.tag_name)}
        />
      ))}
    </div>
  )
}

function VersionStrip({
  releases,
  repo,
  selectedTag,
  onSelect,
  latestTag,
}: {
  releases: GitHubRelease[]
  repo: Repo
  selectedTag: string | null
  onSelect: (tag: string) => void
  latestTag: string | null
}) {
  return (
    <div className="-mx-4 mb-6 px-4 lg:hidden">
      <div className="sticky top-[72px] z-30 border-y border-white/10 bg-[#0A0A0B]/95 py-3 backdrop-blur-md">
        <div className="mb-2 px-1 text-label text-[#8A8A90]">Versions</div>
        <div className="custom-scrollbar flex snap-x snap-mandatory gap-1 overflow-x-auto pb-1">
          {releases.map((release) => (
            <div key={release.id} className="snap-start">
              <VersionPill
                release={release}
                repo={repo}
                isSelected={release.tag_name === selectedTag}
                isLatest={release.tag_name === latestTag}
                onClick={() => onSelect(release.tag_name)}
                compact
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ReleaseDetail({ release, repo }: { release: GitHubRelease; repo: Repo }) {
  const meta = REPO_META[repo]
  const nightly = isNightlyRelease(repo, release)
  const beta = isBeta(release)

  return (
    <motion.article
      key={release.id}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18 }}
      className="rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:p-8"
    >
      <div className="mb-6 flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-xs text-[var(--accent)]">
              {release.tag_name}
            </span>
            {nightly && (
              <span className="text-xs text-amber-200/80">Nightly build</span>
            )}
            {!nightly && beta && (
              <span className="text-xs text-[#8A8A90]">Beta</span>
            )}
            {!nightly && !beta && release.prerelease && (
              <span className="text-xs text-[#8A8A90]">Pre-release</span>
            )}
          </div>
          <h2 className="break-words font-display text-2xl font-medium tracking-tight text-[#F5F5F5] sm:text-3xl">
            {release.name || release.tag_name}
          </h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#8A8A90]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDate(release.published_at)}
            </span>
            <a
              href={release.author.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <img
                src={release.author.avatar_url}
                alt=""
                className="h-5 w-5 rounded-full border border-white/10"
              />
              <span>{release.author.login}</span>
            </a>
          </div>
        </div>
        <a
          href={release.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:w-auto"
        >
          View on GitHub
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {nightly && (
        <p className="mb-6 rounded-lg border border-amber-300/15 bg-amber-300/[0.025] p-4 text-sm leading-relaxed text-[#C5C5CA]">
          Rolling test build from the latest Flick development code. It can be
          unstable, and its version number changes with each automated build.
        </p>
      )}

      <div className="changelog-prose">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {release.body || "No release notes provided."}
        </ReactMarkdown>
      </div>

      <div className="mt-8 flex items-center border-t border-white/10 pt-4">
        <a
          href={meta.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-[#8A8A90] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <img src={meta.logo} alt="" className="h-5 w-5" />
          All {meta.label} releases
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </motion.article>
  )
}

export function Changelog() {
  const [activeRepo, setActiveRepo] = useState<Repo>("Flick")
  const [channel, setChannel] = useState<Channel>("regular")
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const detailRef = useRef<HTMLElement>(null)

  const { releases: allReleases, isLoading, error } = useGitHubReleases(activeRepo)
  const split = useMemo(
    () => splitReleases(activeRepo, allReleases),
    [activeRepo, allReleases],
  )
  const releases = channel === "nightly" ? split.nightly : split.regular
  const latestTag = channel === "nightly"
    ? split.latestNightly?.tag_name ?? null
    : split.latestRegular?.tag_name ?? null

  const effectiveSelectedTag =
    (selectedTag && releases.some((release) => release.tag_name === selectedTag)
      ? selectedTag
      : null) ?? latestTag ?? releases[0]?.tag_name ?? null

  const selectedRelease = useMemo(
    () => releases.find((release) => release.tag_name === effectiveSelectedTag),
    [releases, effectiveSelectedTag],
  )

  const handleRepoChange = (repo: Repo) => {
    setActiveRepo(repo)
    setChannel("regular")
    setSelectedTag(null)
  }

  const handleChannelChange = (next: Channel) => {
    setChannel(next)
    setSelectedTag(null)
  }

  const handleVersionSelect = (tag: string) => {
    setSelectedTag(tag)
    if (window.innerWidth < 1024 && detailRef.current) {
      const top =
        detailRef.current.getBoundingClientRect().top + window.scrollY - 180
      window.scrollTo({ top, behavior: "smooth" })
    }
  }

  const loading = isLoading && allReleases.length === 0

  return (
    <main className="relative min-h-screen bg-[#0A0A0B] px-4 pb-20 pt-28 sm:px-6 sm:pt-32">
      <title>Changelog — Moss Laboratories</title>
      <meta
        name="description"
        content="Release history for Flick and Latch, including Flick Nightly test builds, pulled live from GitHub."
      />
      <PlasmaWave />
      <div className="relative z-10 mx-auto max-w-7xl">
        <Link
          to="/"
          className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-[#8A8A90] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Moss
        </Link>

        <div className="mb-8 sm:mb-10">
          <div className="mb-3 flex items-center gap-3">
            <GitCommit className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
            <h1 className="font-display text-4xl font-medium tracking-tight text-[#F5F5F5] sm:text-5xl">
              Changelog
            </h1>
          </div>
          <p className="max-w-2xl leading-relaxed text-[#8A8A90]">
            Release notes for Flick and Latch, pulled live from GitHub. Regular
            releases are shown by default; Flick Nightly builds are in their own
            channel.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3 sm:mb-8">
          <div
            className="inline-flex w-full rounded-lg border border-white/10 bg-white/[0.02] p-1 sm:w-auto"
            role="group"
            aria-label="App"
          >
            {REPOS.map((repo) => {
              const meta = REPO_META[repo]
              const isActive = repo === activeRepo
              return (
                <button
                  key={repo}
                  type="button"
                  onClick={() => handleRepoChange(repo)}
                  aria-pressed={isActive}
                  className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:flex-none sm:px-5 ${
                    isActive
                      ? "bg-white/[0.08] text-[#F5F5F5]"
                      : "text-[#8A8A90] hover:text-[#F5F5F5]"
                  }`}
                >
                  <img src={meta.logo} alt="" className="h-4 w-4" />
                  {meta.label}
                </button>
              )
            })}
          </div>

          {activeRepo === "Flick" && (
            <div
              className="inline-flex w-full rounded-lg border border-white/10 bg-white/[0.02] p-1 sm:w-auto"
              role="group"
              aria-label="Release channel"
            >
              {(["regular", "nightly"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleChannelChange(value)}
                  aria-pressed={channel === value}
                  className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                    channel === value
                      ? "bg-white/[0.08] text-[#F5F5F5]"
                      : "text-[#8A8A90] hover:text-[#F5F5F5]"
                  }`}
                >
                  {value === "regular" ? "Releases" : "Nightly"}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center gap-4 py-24">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" aria-hidden="true" />
            <p className="text-sm text-[#8A8A90]">
              Loading {REPO_META[activeRepo].label} releases
            </p>
          </div>
        )}

        {!loading && error && allReleases.length === 0 && (
          <div className="rounded-xl border border-white/10 px-6 py-10 text-center">
            <AlertCircle className="mx-auto mb-4 h-8 w-8 text-red-400" aria-hidden="true" />
            <h2 className="mb-2 font-display text-xl font-medium text-[#F5F5F5]">
              Could not load releases
            </h2>
            <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-[#8A8A90]">
              GitHub may be unreachable or the API rate limit was reached. Try
              again in a moment.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && releases.length === 0 && (
          <div className="rounded-xl border border-white/10 px-6 py-10 text-center">
            <p className="text-sm text-[#8A8A90]">
              {channel === "nightly"
                ? "No Nightly builds have been published yet."
                : "No regular releases found."}
            </p>
          </div>
        )}

        {!loading && releases.length > 0 && (
          <VersionStrip
            releases={releases}
            repo={activeRepo}
            selectedTag={effectiveSelectedTag}
            onSelect={handleVersionSelect}
            latestTag={channel === "nightly" ? null : latestTag}
          />
        )}

        {!loading && releases.length > 0 && (
          <div className="grid items-start gap-6 lg:grid-cols-[300px_1fr]">
            <aside className="hidden space-y-4 lg:sticky lg:top-28 lg:block">
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <div className="mb-2 flex items-center justify-between px-2 pt-1">
                  <span className="text-label text-[#8A8A90]">
                    {channel === "nightly" ? "Nightly builds" : "Versions"}
                  </span>
                  <span className="font-mono text-xs text-[#8A8A90] tabular-nums">
                    {releases.length}
                  </span>
                </div>
                {channel === "nightly" && (
                  <p className="mb-2 px-2 text-xs leading-relaxed text-[#8A8A90]">
                    Rolling builds from the Flick development branch.
                  </p>
                )}
                <div className="custom-scrollbar max-h-[60vh] overflow-y-auto pr-1">
                  <VersionList
                    releases={releases}
                    repo={activeRepo}
                    selectedTag={effectiveSelectedTag}
                    onSelect={setSelectedTag}
                    latestTag={channel === "nightly" ? null : latestTag}
                  />
                </div>
              </div>
            </aside>

            <section ref={detailRef} className="min-w-0" aria-live="polite">
              <AnimatePresence mode="wait">
                {selectedRelease ? (
                  <ReleaseDetail
                    key={selectedRelease.id}
                    release={selectedRelease}
                    repo={activeRepo}
                  />
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="rounded-xl border border-white/10 p-12 text-center"
                  >
                    <p className="text-sm text-[#8A8A90]">
                      Select a version to view its release notes.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </div>
        )}
      </div>
    </main>
  )
}
