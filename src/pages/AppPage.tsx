import { Link } from "react-router"
import { motion } from "framer-motion"
import {
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  GitCommit,
  Smartphone,
  TriangleAlert,
} from "lucide-react"
import { PlasmaWave } from "@/components/PlasmaWave"
import { DiagonalMockupShowcase } from "@/components/DiagonalMockupShowcase"
import { useGitHubReleases } from "@/hooks/useGitHubReleases"
import { APPS, type AppInfo } from "@/lib/apps"
import { useMossStore } from "@/stores/useMossStore"
import {
  assetDownloadUrl,
  findAsset,
  getApkAssets,
  splitReleases,
} from "@/lib/releases"

const primaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-[#0A0A0B] transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

const secondaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

const quietLink =
  "inline-flex min-h-11 items-center gap-2 rounded-lg px-2 py-2 text-sm text-[#8A8A90] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

export function AppPage({ app }: { app: AppInfo }) {
  const reducedMotion = useMossStore((s) => s.reducedMotion)
  const { releases, isLoading } = useGitHubReleases(app.repo)
  const { latestRegular, latestNightly } = splitReleases(app.repo, releases)
  const version = latestRegular?.tag_name ?? null
  const nightly = app.slug === "flick" ? latestNightly : null
  const nightlyApk =
    findAsset(nightly, /^flick-nightly-arm64\.apk$/i) ??
    (nightly ? getApkAssets(nightly)[0] : undefined)
  const other = APPS[app.slug === "flick" ? "latch" : "flick"]

  const infoText = version
    ? `${app.name} ${version} / ${app.requirements} / Open source`
    : `${app.name} / ${app.requirements} / Open source`

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    name: app.name,
    operatingSystem: "Android",
    applicationCategory:
      app.slug === "latch" ? "SecurityApplication" : "MultimediaApplication",
    description: app.shortDescription,
    downloadUrl: app.playUrl,
    softwareVersion: version ?? undefined,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: "Moss Laboratories" },
  }

  return (
    <main className="relative min-h-screen bg-[#0A0A0B]">
      <title>{`${app.name} — ${app.tagline} — Moss Laboratories`}</title>
      <meta name="description" content={app.shortDescription} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PlasmaWave />

      <div className="relative z-10 px-4 pt-28 sm:px-6 sm:pt-32">
        <div className="mx-auto max-w-7xl">
          <Link to="/" className={`mb-6 ${quietLink}`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Moss
          </Link>

          <div className="mb-14 grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.35 }}
            >
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <img src={app.logo} alt="" className="h-9 w-9" />
                <span className="text-label">{app.label}</span>
                {version && (
                  <span className="font-mono text-xs text-[#8A8A90]">
                    {version}
                  </span>
                )}
              </div>

              <h1 className="mb-2 font-display text-5xl font-medium tracking-tight text-[#F5F5F5] sm:text-6xl">
                {app.name}
              </h1>
              <p className="mb-6 text-base text-[#8A8A90]">{app.tagline}</p>

              <p className="mb-7 max-w-xl text-base leading-relaxed text-[#C5C5CA]">
                {app.description}
              </p>

              <ul className="mb-8 flex flex-wrap gap-x-6 gap-y-2">
                {app.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-center gap-2.5 text-sm text-[#C5C5CA]"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: app.color }}
                      aria-hidden="true"
                    />
                    {bullet}
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={app.playUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primaryButton}
                  style={{ backgroundColor: app.color }}
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  Get on Google Play
                </a>
                <a
                  href={app.releasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryButton}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  GitHub releases
                </a>
                {app.siteUrl && (
                  <a
                    href={app.siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={quietLink}
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Official site
                  </a>
                )}
              </div>

              {app.slug === "flick" && (
                <aside
                  aria-label="Flick Nightly"
                  className="mt-7 max-w-xl rounded-xl border border-amber-300/15 bg-amber-300/[0.025] p-4 sm:p-5"
                >
                  <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <TriangleAlert
                      className="h-4 w-4 text-amber-200/80"
                      aria-hidden="true"
                    />
                    <h2 className="text-sm font-medium text-[#F5F5F5]">
                      Flick Nightly
                    </h2>
                    <span className="font-mono text-xs text-[#8A8A90]">
                      {isLoading
                        ? "test builds"
                        : nightly
                          ? `${nightly.name?.includes("canary.") ? nightly.name : "canary"} · ARM64`
                          : "ARM64 test builds"}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#8A8A90]">
                    Automated builds from the latest development code. They can
                    be unstable; use regular releases unless you are testing
                    changes or reporting bugs.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                    {nightly && nightlyApk && (
                      <a
                        href={assetDownloadUrl(nightly, nightlyApk.name)}
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#F5F5F5] underline decoration-white/25 underline-offset-4 transition-colors hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        Download Nightly APK
                      </a>
                    )}
                    <a
                      href={
                        nightly?.html_url ??
                        "https://github.com/moss-apps/Flick/releases/tag/canary"
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 text-sm text-[#C5C5CA] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      Nightly release details
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </aside>
              )}
            </motion.div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.45, delay: reducedMotion ? 0 : 0.08 }}
            >
              <img
                src={app.banner}
                alt={`${app.name} app banner`}
                className="w-full rounded-xl border border-white/10"
                loading="eager"
              />
            </motion.div>
          </div>

          <div className="mb-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-y border-white/10 py-3">
            <span className="font-mono text-xs text-[#8A8A90]">{infoText}</span>
            <div className="flex flex-wrap items-center gap-x-4">
              <Link
                to="/changelog"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm text-[#8A8A90] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <GitCommit className="h-4 w-4" aria-hidden="true" />
                Changelog
              </Link>
              <Link
                to="/downloads"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm text-[#8A8A90] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                All downloads
              </Link>
            </div>
          </div>

          <div className="mb-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {app.features.map((feature) => (
              <div
                key={feature.label}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:p-5"
              >
                <feature.icon
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: app.color }}
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-medium text-[#F5F5F5]">
                    {feature.label}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#8A8A90]">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <DiagonalMockupShowcase
        id={app.slug}
        appName={app.name}
        logoSrc={app.logo}
        headerLabel={`${app.name} / ${app.tagline}`}
        infoText={infoText}
        mockups={app.mockups}
        screenNames={app.screenNames}
        callouts={app.callouts}
      />

      <div className="relative z-10 px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <Link
            to={`/${other.slug}`}
            className="group flex min-h-11 flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 p-6 transition-colors hover:border-white/25 sm:p-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <div className="flex items-center gap-4">
              <img src={other.logo} alt="" className="h-8 w-8" />
              <div>
                <p className="mb-1 text-sm text-[#8A8A90]">Also from Moss</p>
                <p className="font-display text-xl font-medium text-[#F5F5F5]">
                  {other.name} — {other.tagline}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-2 text-sm text-[#C5C5CA] transition-colors group-hover:text-[#F5F5F5]">
              View {other.name}
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>
        </div>
      </div>
    </main>
  )
}
