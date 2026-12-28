import { Link } from "react-router"
import { ArrowRight, Download, ExternalLink, Smartphone } from "lucide-react"
import AcidSquares from "./AcidSquares"
import { useMossStore } from "@/stores/useMossStore"
import { useIsMobile } from "@/hooks/useIsMobile"
import { APP_LIST } from "@/lib/apps"

const primaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#F5F5F5] px-4 py-2.5 text-sm font-medium text-[#0A0A0B] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

const secondaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

export function Ecosystem() {
  const isMobile = useIsMobile()
  const performanceMode = useMossStore((s) => s.performanceMode)
  const reducedMotion = useMossStore((s) => s.reducedMotion)
  const showShader = !isMobile && !performanceMode && !reducedMotion

  return (
    <section
      id="ecosystem"
      className="relative overflow-hidden px-4 py-16 sm:px-6 md:py-20 lg:py-28"
    >
      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
          <h2 className="text-display text-[clamp(2rem,5vw,4rem)] text-[#F5F5F5]">
            A private vault.
            <br />
            <span className="text-[#8A8A90]">A careful music player.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-[#8A8A90]">
            Latch keeps photos, videos and documents out of sight. Flick plays
            lossless music through your phone or USB DAC. Both work with files
            you already own, and Latch can hand audio to Flick when you want to
            listen.
          </p>
        </div>

        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-xl border border-white/10">
          {showShader && (
            <div className="pointer-events-none absolute inset-0">
              <AcidSquares
                detail="low"
                opacity={0.38}
                color1="#14B8A6"
                color2="#0EA5E9"
                color3="#5EEAD4"
                speed={0.3}
                mouseInteraction={false}
              />
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0A0B]/55 via-[#0A0A0B]/65 to-[#0A0A0B]/80" />

          <div className="relative grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 md:divide-x md:divide-y-0">
            {APP_LIST.map((app) => (
              <article key={app.slug} className="flex flex-col p-6 sm:p-8 lg:p-10">
                <div className="mb-5 flex items-center gap-3">
                  <img src={app.logo} alt="" className="h-7 w-7" />
                  <span className="text-label">{app.label}</span>
                </div>
                <h3 className="mb-3 font-display text-2xl font-medium text-[#F5F5F5] sm:text-3xl">
                  {app.name}
                </h3>
                <p className="mb-5 max-w-md text-[15px] leading-relaxed text-[#C5C5CA]">
                  {app.description}
                </p>
                <ul className="mb-7 space-y-2">
                  {app.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-center gap-2.5 text-sm text-[#C5C5CA]"
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: app.color }}
                        aria-hidden="true"
                      />
                      {bullet}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center gap-3">
                  <a
                    href={app.playUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={primaryButton}
                  >
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    Google Play
                  </a>
                  <a
                    href={app.releasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={secondaryButton}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Releases
                  </a>
                  {app.siteUrl && (
                    <a
                      href={app.siteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 py-2 text-sm text-[#C5C5CA] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      Official site
                    </a>
                  )}
                </div>
                <Link
                  to={`/${app.slug}`}
                  className="mt-4 inline-flex min-h-11 w-fit items-center gap-2 text-sm text-[#C5C5CA] underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  More about {app.name}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
