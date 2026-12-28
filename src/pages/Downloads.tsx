import { useMemo } from "react"
import { Link } from "react-router"
import { motion } from "framer-motion"
import {
  AlertCircle,
  ArrowLeft,
  Download,
  ExternalLink,
  Loader2,
  Tag,
  TrendingUp,
  TriangleAlert,
} from "lucide-react"
import { PlasmaWave } from "@/components/PlasmaWave"
import { useGitHubReleases } from "@/hooks/useGitHubReleases"
import { APPS, type AppInfo } from "@/lib/apps"
import { useMossStore } from "@/stores/useMossStore"
import type { GitHubRelease } from "@/lib/github"
import {
  assetDownloadUrl,
  assetLabel,
  findAsset,
  getApkAssets,
  getDesktopAssets,
  splitReleases,
} from "@/lib/releases"

const NIGHTLY_RELEASE_URL = "https://github.com/moss-apps/Flick/releases/tag/canary"

interface SeriesPoint {
  date: number
  value: number
}

interface Series {
  points: SeriesPoint[]
  total: number
}

function buildSeries(releases: GitHubRelease[]): Series {
  const sorted = [...releases].sort(
    (a, b) =>
      new Date(a.published_at).getTime() - new Date(b.published_at).getTime(),
  )

  let cumulative = 0
  const points = sorted.map((release) => {
    cumulative += release.assets.reduce((sum, asset) => sum + asset.download_count, 0)
    return { date: new Date(release.published_at).getTime(), value: cumulative }
  })

  return { points, total: cumulative }
}

function formatCompact(value: number): string {
  if (value >= 1e6) return `${(value / 1e6).toFixed(1).replace(/\.0$/, "")}M`
  if (value >= 1e3) return `${(value / 1e3).toFixed(1).replace(/\.0$/, "")}k`
  return String(value)
}

function formatFull(value: number): string {
  return value.toLocaleString()
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

function formatDateShort(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    year: "2-digit",
  })
}

function releaseStatus(release: GitHubRelease): string | null {
  if (release.prerelease || /-(beta|alpha|rc)/i.test(release.tag_name)) {
    return "Beta"
  }
  return null
}

const linkButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

const primaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#F5F5F5] px-4 py-2.5 text-sm font-medium text-[#0A0A0B] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

function PlayBadge({ app }: { app: AppInfo }) {
  return (
    <a
      href={app.playUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Get ${app.name} on Google Play`}
      className="inline-flex min-h-11 items-center rounded-lg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    >
      <img
        src="/assets/play_badge.png"
        alt="Get it on Google Play"
        className="h-11 w-auto"
      />
    </a>
  )
}

function AssetLink({
  release,
  name,
  label,
}: {
  release: GitHubRelease
  name: string
  label: string
}) {
  return (
    <a
      href={assetDownloadUrl(release, name)}
      className={linkButton}
    >
      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
      {label}
    </a>
  )
}

function DownloadSection({
  app,
  release,
}: {
  app: AppInfo
  release: GitHubRelease | null
}) {
  const apkAssets = release ? getApkAssets(release) : []
  const desktopAssets =
    app.slug === "latch" && release ? getDesktopAssets(release) : []
  const status = release ? releaseStatus(release) : null
  const titleId = `${app.slug}-download-title`
  const releaseHref = release?.html_url ?? app.releasesUrl

  return (
    <section
      aria-labelledby={titleId}
      className="border-t border-white/10 py-8 first:border-t-0 first:pt-0"
    >
      <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2">
        <img src={app.logo} alt="" className="h-8 w-8" />
        <h2
          id={titleId}
          className="font-display text-2xl font-medium text-[#F5F5F5]"
        >
          Download {app.name}
        </h2>
        {release && (
          <span className="text-sm text-[#8A8A90]">
            {release.tag_name}
            {status ? ` · ${status}` : ""}
          </span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
          <h3 className="font-display text-lg font-medium text-[#F5F5F5]">
            Mobile app
          </h3>
          <p className="mt-1 mb-5 max-w-md text-sm leading-relaxed text-[#8A8A90]">
            {app.shortDescription}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-3">
            {apkAssets.map((asset) => (
              <AssetLink
                key={asset.id}
                release={release!}
                name={asset.name}
                label={
                  apkAssets.length > 1 ? assetLabel(asset.name) : "Download APK"
                }
              />
            ))}
            <PlayBadge app={app} />
          </div>
        </div>

        {app.slug === "latch" && (
          <div className="flex flex-col rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
            <h3 className="font-display text-lg font-medium text-[#F5F5F5]">
              Desktop companion
            </h3>
            <p className="mt-1 mb-5 max-w-md text-sm leading-relaxed text-[#8A8A90]">
              latchd hosts Latch Web on your computer for QR pairing, backup,
              restore and export over Wi-Fi or USB.
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-3">
              {desktopAssets.map((asset) => (
                <AssetLink
                  key={asset.id}
                  release={release!}
                  name={asset.name}
                  label={assetLabel(asset.name)}
                />
              ))}
              {!release && (
                <p className="text-sm text-[#8A8A90]">
                  Linux and Windows builds are listed with each release.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <a
          href={releaseHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 text-[#C5C5CA] underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          {release ? "Release notes and checksums" : "View releases on GitHub"}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        {app.siteUrl && !release && (
          <a
            href={app.siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 text-[#8A8A90] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            Official Flick site
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  )
}

function NightlySection({ release }: { release: GitHubRelease | null }) {
  const apk =
    findAsset(release, /^flick-nightly-arm64\.apk$/i) ??
    (release ? getApkAssets(release)[0] : undefined)

  return (
    <section
      aria-labelledby="flick-nightly-title"
      className="mb-10 rounded-xl border border-amber-300/15 bg-amber-300/[0.025] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="mb-2 flex items-center gap-2">
            <TriangleAlert
              className="h-4 w-4 text-amber-200/80"
              aria-hidden="true"
            />
            <h2
              id="flick-nightly-title"
              className="font-display text-xl font-medium text-[#F5F5F5]"
            >
              Flick Nightly
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#8A8A90]">
            Automated test builds from the latest Flick development branch. Use
            these to try changes early and report bugs; they move quickly and
            may be unstable. Stable and beta releases above are the default
            choice.
          </p>
          <p className="mt-3 font-mono text-xs leading-relaxed text-[#8A8A90]">
            ARM64 APK only · Package com.mossapps.flick.canary
            {release
              ? ` · ${release.tag_name === "canary" && /canary\.\d+/.test(release.name ?? "") ? `${release.name} · ` : ""}updated ${formatDate(release.published_at)}`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {release && apk && (
            <a href={assetDownloadUrl(release, apk.name)} className={linkButton}>
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              Download Nightly APK
            </a>
          )}
          <a
            href={release?.html_url ?? NIGHTLY_RELEASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={release ? linkButton : primaryButton}
          >
            {release ? "Nightly release details" : "Open Nightly release"}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}

const CHART = { W: 800, H: 340, padL: 52, padR: 24, padT: 28, padB: 40 }

function CumulativeChart({ latches, flicks }: { latches: Series; flicks: Series }) {
  const reducedMotion = useMossStore((s) => s.reducedMotion)
  const { W, H, padL, padR, padT, padB } = CHART
  const plotW = W - padL - padR
  const plotH = H - padT - padB
  const series = [
    { key: "Latch" as const, data: latches, color: APPS.latch.color },
    { key: "Flick" as const, data: flicks, color: APPS.flick.color },
  ]

  const allDates = series.flatMap((item) => item.data.points.map((p) => p.date))
  const minDate = allDates.length ? Math.min(...allDates) : 0
  const maxDate = allDates.length ? Math.max(...allDates) : 1
  const dateSpan = maxDate - minDate || 1
  const maxValue = Math.max(
    ...series.map((item) => item.data.points.at(-1)?.value ?? 0),
    1,
  )

  const xScale = (date: number) => padL + ((date - minDate) / dateSpan) * plotW
  const yScale = (value: number) => padT + plotH - (value / maxValue) * plotH
  const linePath = (points: SeriesPoint[]) =>
    points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${xScale(p.date)} ${yScale(p.value)}`)
      .join(" ")
  const areaPath = (points: SeriesPoint[]) => {
    if (!points.length) return ""
    const baseline = padT + plotH
    const last = points.at(-1)!
    return `M ${xScale(points[0].date)} ${baseline} ${points
      .map((p) => `L ${xScale(p.date)} ${yScale(p.value)}`)
      .join(" ")} L ${xScale(last.date)} ${baseline} Z`
  }

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((fraction) => ({
    value: Math.round(maxValue * fraction),
    y: yScale(maxValue * fraction),
  }))
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((fraction) => ({
    date: minDate + dateSpan * fraction,
    x: padL + fraction * plotW,
  }))
  const tickStyle = {
    fontSize: 11,
    fontFamily: "var(--font-mono, monospace)",
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full min-w-[560px]"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Cumulative downloads over time for Latch and Flick regular releases"
    >
      <defs>
        {series.map((item) => (
          <linearGradient key={item.key} id={`grad-${item.key}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={item.color} stopOpacity={0.22} />
            <stop offset="100%" stopColor={item.color} stopOpacity={0} />
          </linearGradient>
        ))}
      </defs>

      {yTicks.map((tick, i) => (
        <g key={i}>
          <line
            x1={padL}
            x2={W - padR}
            y1={tick.y}
            y2={tick.y}
            stroke="rgba(255,255,255,0.07)"
            strokeWidth={1}
          />
          <text
            x={padL - 10}
            y={tick.y + 4}
            textAnchor="end"
            className="fill-[#8A8A90] tabular-nums"
            style={tickStyle}
          >
            {formatCompact(tick.value)}
          </text>
        </g>
      ))}

      {xTicks.map((tick, i) => (
        <text
          key={i}
          x={tick.x}
          y={H - padB + 22}
          textAnchor={i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"}
          className="fill-[#8A8A90]"
          style={tickStyle}
        >
          {formatDateShort(tick.date)}
        </text>
      ))}

      {series.map((item) =>
        item.data.points.length > 1 ? (
          <motion.path
            key={`area-${item.key}`}
            d={areaPath(item.data.points)}
            fill={`url(#grad-${item.key})`}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reducedMotion ? 0 : 0.6, delay: reducedMotion ? 0 : 0.2 }}
          />
        ) : null,
      )}

      {series.map((item, index) =>
        item.data.points.length > 0 ? (
          <motion.path
            key={`line-${item.key}`}
            d={linePath(item.data.points)}
            fill="none"
            stroke={item.color}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            initial={reducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: reducedMotion ? 0 : 1.1,
              delay: reducedMotion ? 0 : 0.1 + index * 0.15,
              ease: "easeInOut",
            }}
          />
        ) : null,
      )}

      {series.map((item) => {
        const last = item.data.points.at(-1)
        if (!last) return null
        return (
          <circle
            key={`end-${item.key}`}
            cx={xScale(last.date)}
            cy={yScale(last.value)}
            r={4}
            fill={item.color}
            stroke="#0A0A0B"
            strokeWidth={2}
          />
        )
      })}
    </svg>
  )
}

function StatCard({
  app,
  series,
  releaseCount,
  latestTag,
}: {
  app: AppInfo
  series: Series
  releaseCount: number
  latestTag: string | null
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <img src={app.logo} alt="" className="h-8 w-8" />
        <span className="font-display text-lg font-medium text-[#F5F5F5]">
          {app.name}
        </span>
        <span
          className="ml-auto h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: app.color }}
          aria-hidden="true"
        />
      </div>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="font-display text-4xl font-medium tracking-tight text-[#F5F5F5] tabular-nums sm:text-5xl">
          {formatFull(series.total)}
        </span>
        <span className="text-sm text-[#8A8A90]">downloads</span>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-xs text-[#8A8A90]">
        <span className="inline-flex items-center gap-1.5">
          <Tag className="h-3.5 w-3.5" aria-hidden="true" />
          {releaseCount} {releaseCount === 1 ? "release" : "releases"}
        </span>
        {latestTag && (
          <span className="font-mono">{latestTag}</span>
        )}
      </div>
    </div>
  )
}

export function Downloads() {
  const latch = useGitHubReleases("Latch")
  const flick = useGitHubReleases("Flick")

  const latchReleases = useMemo(() => splitReleases("Latch", latch.releases), [latch.releases])
  const flickReleases = useMemo(() => splitReleases("Flick", flick.releases), [flick.releases])

  const latchSeries = useMemo(() => buildSeries(latchReleases.regular), [latchReleases.regular])
  const flickSeries = useMemo(() => buildSeries(flickReleases.regular), [flickReleases.regular])

  const isLoading = latch.isLoading || flick.isLoading
  const error = latch.error || flick.error
  const hasData = latch.releases.length > 0 || flick.releases.length > 0
  const combinedTotal = latchSeries.total + flickSeries.total

  return (
    <main className="relative min-h-screen bg-[#0A0A0B] px-4 pb-20 pt-28 sm:px-6 sm:pt-32">
      <title>Downloads — Moss Laboratories</title>
      <meta
        name="description"
        content="Download Flick for Android and Latch for Android, Linux and Windows. Try Flick Nightly test builds and view download stats for both apps."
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
            <TrendingUp className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
            <h1 className="font-display text-4xl font-medium tracking-tight text-[#F5F5F5] sm:text-5xl">
              Downloads
            </h1>
          </div>
          <p className="max-w-2xl leading-relaxed text-[#8A8A90]">
            Get Flick and Latch for Android, plus the latchd desktop companion for
            Linux and Windows. Builds are hosted on GitHub, and Flick Nightly is
            available below for early testing.
          </p>
        </div>

        <div className="mb-10">
          <DownloadSection app={APPS.latch} release={latchReleases.latestRegular} />
          <DownloadSection app={APPS.flick} release={flickReleases.latestRegular} />
        </div>

        <NightlySection release={flickReleases.latestNightly} />

        {isLoading && !hasData && (
          <div className="flex flex-col items-center justify-center gap-4 py-16">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" aria-hidden="true" />
            <p className="text-sm text-[#8A8A90]">Loading download stats</p>
          </div>
        )}

        {!isLoading && error && !hasData && (
          <div className="rounded-xl border border-white/10 px-6 py-10 text-center">
            <AlertCircle className="mx-auto mb-4 h-8 w-8 text-red-400" aria-hidden="true" />
            <h2 className="mb-2 font-display text-xl font-medium text-[#F5F5F5]">
              Download stats are unavailable
            </h2>
            <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-[#8A8A90]">
              The download links above still work. Stats could not be loaded
              because GitHub is unreachable or the API rate limit was reached.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={linkButton}
            >
              Retry
            </button>
          </div>
        )}

        {!error && hasData && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-medium text-[#F5F5F5]">
              Download stats
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
              <StatCard
                app={APPS.latch}
                series={latchSeries}
                releaseCount={latchReleases.regular.length}
                latestTag={latchReleases.latestRegular?.tag_name ?? null}
              />
              <StatCard
                app={APPS.flick}
                series={flickSeries}
                releaseCount={flickReleases.regular.length}
                latestTag={flickReleases.latestRegular?.tag_name ?? null}
              />
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] py-5 sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-0">
                <div className="flex items-center gap-2">
                  <Download className="h-4 w-4 text-[#8A8A90]" aria-hidden="true" />
                  <h3 className="text-label text-[#8A8A90]">Cumulative downloads</h3>
                </div>
                <div className="flex items-center gap-5">
                  {[APPS.latch, APPS.flick].map((app) => (
                    <span
                      key={app.slug}
                      className="inline-flex items-center gap-2 text-xs text-[#8A8A90]"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: app.color }}
                        aria-hidden="true"
                      />
                      {app.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto px-2 pb-1 sm:px-0">
                <CumulativeChart latches={latchSeries} flicks={flickSeries} />
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 pt-5 sm:px-0">
                <p className="max-w-xl text-xs leading-relaxed text-[#8A8A90]">
                  Total downloads for regular release assets, grouped by release
                  date. Nightly builds are not included.
                </p>
                <span className="font-mono text-sm text-[#8A8A90] tabular-nums">
                  {formatFull(combinedTotal)} total
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
