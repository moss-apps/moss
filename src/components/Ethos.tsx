import type { LucideIcon } from "lucide-react"
import { Code2, HardDrive, Heart, Mail } from "lucide-react"
import AcidSquares from "./AcidSquares"
import { useMossStore } from "@/stores/useMossStore"
import { useIsMobile } from "@/hooks/useIsMobile"

const principles: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Code2,
    title: "Open source",
    body: "Flick and Latch are developed in the open. You can read the code, report issues and follow each release on GitHub.",
  },
  {
    icon: Heart,
    title: "No ads or tracking",
    body: "No advertising, no attention loop and no selling your data. Flick has no ads, premium tier or telemetry, and Latch is built to work without an account.",
  },
  {
    icon: HardDrive,
    title: "Your files stay yours",
    body: "Flick plays music from local storage, SD cards and USB drives. Latch keeps your vault on your device, with backups to local files, desktop latchd or WebDAV.",
  },
]

export function Ethos() {
  const isMobile = useIsMobile()
  const performanceMode = useMossStore((s) => s.performanceMode)
  const reducedMotion = useMossStore((s) => s.reducedMotion)
  const showShader = !isMobile && !performanceMode && !reducedMotion

  return (
    <section
      id="ethos"
      className="relative overflow-hidden px-4 py-16 sm:px-6 md:py-20 lg:py-28"
    >
      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
          <h2 className="text-display text-[clamp(1.85rem,4.5vw,3.25rem)] text-[#F5F5F5]">
            Open source. Free to use.
            <span className="text-[#8A8A90]"> Respectful by design.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg leading-relaxed text-[#8A8A90]">
            Moss makes tools for private files and careful listening. These are
            the choices behind them.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-white/10">
          {showShader && (
            <div className="pointer-events-none absolute inset-0">
              <AcidSquares
                detail="low"
                opacity={0.34}
                color1="#14B8A6"
                color2="#0EA5E9"
                color3="#5EEAD4"
                speed={0.28}
                mouseInteraction={false}
              />
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0A0B]/60 via-[#0A0A0B]/70 to-[#0A0A0B]/85" />

          <div className="relative">
            <div className="grid grid-cols-1 divide-y divide-white/10 border-b border-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
              {principles.map((principle) => (
                <article key={principle.title} className="p-6 sm:p-8">
                  <principle.icon
                    className="mb-5 h-5 w-5 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <h3 className="mb-3 font-display text-xl font-medium text-[#F5F5F5]">
                    {principle.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#C5C5CA]">
                    {principle.body}
                  </p>
                </article>
              ))}
            </div>

            <div className="p-6 sm:p-8 md:p-10 lg:p-12">
              <div className="max-w-2xl">
                <p className="mb-4 text-label text-[var(--accent)]">
                  Why Moss exists
                </p>
                <div className="space-y-4">
                  <p className="text-base leading-relaxed text-[#C5C5CA] md:text-lg">
                    We build tools we want to use: software that works with local
                    files, respects your device and does not depend on an account
                    or an attention loop.
                  </p>
                  <p className="text-base leading-relaxed text-[#C5C5CA] md:text-lg">
                    Releases are developed in the open. When something is still a
                    test build, we label it clearly. Flick Nightly sits beside
                    regular releases as an optional channel, not a replacement
                    for them.
                  </p>
                  <p className="font-display text-xl leading-snug text-[#F5F5F5] md:text-2xl">
                    Software should respect your files, your device and your
                    attention.
                  </p>
                </div>
                <div className="mt-8 flex items-center gap-3">
                  <Mail className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <a
                    href="mailto:moss_apps@proton.me"
                    className="inline-flex min-h-11 items-center text-sm text-[#C5C5CA] underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    moss_apps@proton.me
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
