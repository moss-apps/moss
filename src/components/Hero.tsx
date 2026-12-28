import { useMemo } from "react"
import { motion } from "framer-motion"
import AcidSquares from "@/components/AcidSquares"
import { HeroCubes } from "@/components/HeroCubes"
import { APPS } from "@/lib/apps"
import { accentMap, useMossStore } from "@/stores/useMossStore"
import { useIsMobile } from "@/hooks/useIsMobile"

const tint = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16)
  const m = (v: number) =>
    Math.round(v + (255 - v) * amt)
      .toString(16)
      .padStart(2, "0")
  return `#${m((n >> 16) & 255)}${m((n >> 8) & 255)}${m(n & 255)}`
}

const buttonClass =
  "inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2"

export function Hero() {
  const isMobile = useIsMobile()
  const performanceMode = useMossStore((s) => s.performanceMode)
  const reducedMotion = useMossStore((s) => s.reducedMotion)
  const accent = useMossStore((s) => s.accent)

  const lowEnd = isMobile || performanceMode
  const accentHex = accentMap[accent].hex
  const colors = useMemo(
    () => [accentHex, tint(accentHex, 0.3), tint(accentHex, 0.6)],
    [accentHex],
  )
  const { flick, latch } = APPS

  return (
    <section className="relative flex min-h-[100dvh] flex-col overflow-hidden px-4 pb-8 pt-20 sm:px-6 md:pb-10 lg:px-10">
      {reducedMotion ? null : (
        <div className="pointer-events-none absolute inset-0 -z-0">
          <AcidSquares
            detail={lowEnd ? "low" : "medium"}
            speed={lowEnd ? 0.12 : 0.22}
            opacity={lowEnd ? 0.16 : 0.28}
            mouseInteraction={!isMobile}
            color1={colors[0]}
            color2={colors[1]}
            color3={colors[2]}
          />
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-0 h-1/2 bg-gradient-to-t from-canvas to-transparent" />

      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center py-2 md:py-0">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reducedMotion ? 0 : 0.8, ease: "easeOut" }}
          className="w-full max-w-[34rem] md:max-w-[78rem]"
        >
          <HeroCubes className="h-[min(clamp(260px,58vw,520px),44vh)] w-full md:h-[min(clamp(360px,50vw,680px),50vh,calc(100dvh_-_380px))]" />
        </motion.div>
      </div>

      <div className="relative z-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.5, delay: reducedMotion ? 0 : 0.35, ease: "easeOut" }}
        >
          <p className="mb-3 flex items-center gap-3 text-label sm:mb-4">
            <span className="h-px w-6 bg-[var(--accent)]" aria-hidden="true" />
            Two apps · Free and open source
          </p>
          <h1 className="text-display text-[clamp(4.5rem,13vw,11rem)] text-ink">
            Moss
          </h1>
        </motion.div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.5, delay: reducedMotion ? 0 : 0.45, ease: "easeOut" }}
          className="glass relative w-full shrink-0 overflow-hidden rounded-xl p-5 sm:w-[22rem] md:w-[25rem] md:p-6"
        >
          <p className="text-base leading-relaxed text-ink">
            A private media vault and a lossless music player for Android.
            Latch can hand audio to Flick when you want to listen.
          </p>
          <p className="mt-3 text-label text-ink-muted">
            Android 8+ · No ads
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <a
              href={flick.playUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonClass} bg-[var(--accent)] text-canvas transition-[filter] hover:brightness-110 focus-visible:outline-ink`}
            >
              Get Flick
            </a>
            <a
              href={latch.playUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonClass} border border-glass-border text-ink transition-colors hover:bg-glass-hover focus-visible:outline-[var(--accent)]`}
            >
              Get Latch
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
