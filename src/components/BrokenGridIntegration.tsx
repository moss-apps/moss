import { Link } from "react-router"
import { ChevronDown, Fingerprint, Lock, Music, AudioWaveform, Play } from "lucide-react"
import type { LucideIcon } from "lucide-react"

type Feature = { icon: LucideIcon; label: string; hint: string }

const steps: {
  n: string
  title: string
  body: string
  img: string
  alt: string
  features: Feature[]
}[] = [
  {
    n: "01",
    title: "Choose audio in Latch",
    body: "Open an audio file from your vault and choose Flick. Latch passes the track to Flick through its in-memory handoff, so playback starts without exporting a copy first.",
    img: "/assets/latch_banner.png",
    alt: "Latch app banner showing the private vault interface",
    features: [
      { icon: Fingerprint, label: "Biometric unlock", hint: "Face or fingerprint" },
      { icon: Lock, label: "Encrypted vault", hint: "When encryption is enabled" },
    ],
  },
  {
    n: "02",
    title: "Flick plays it",
    body: "Flick plays the track through its Rust audio engine with your chosen output and sound settings. When playback ends, Flick returns you to Latch.",
    img: "/assets/flick_banner.png",
    alt: "Flick app banner showing the music player interface",
    features: [
      { icon: AudioWaveform, label: "Bit-perfect output", hint: "PCM and native DSD" },
      { icon: Play, label: "Gapless playback", hint: "Albums play uninterrupted" },
    ],
  },
]

export function BrokenGridIntegration() {
  return (
    <section
      id="integration"
      className="relative overflow-hidden px-4 py-16 sm:px-6 md:py-20 lg:py-28"
    >
      <div className="relative mx-auto max-w-5xl">
        <div className="mx-auto mb-12 max-w-2xl text-center md:mb-16">
          <h2 className="text-display text-[clamp(2.25rem,5.5vw,4.5rem)] text-[#F5F5F5]">
            From Latch to Flick.
            <span className="text-[#8A8A90]"> Without exporting a copy.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-[#8A8A90]">
            Keep audio in your private vault and still listen through Flick&apos;s
            audio engine. Latch hands the track over in memory and Flick brings
            you back when it is done.
          </p>
        </div>

        {steps.map((step, index) => (
          <div key={step.n}>
            <article className="relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.02]">
              <div className="relative aspect-[16/10] overflow-hidden border-b border-white/10 sm:aspect-[16/8]">
                <img
                  src={step.img}
                  alt={step.alt}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="p-6 sm:p-8 md:p-10">
                <span className="mb-3 block font-mono text-xs text-[#8A8A90]">
                  Step {step.n}
                </span>
                <h3 className="mb-3 font-display text-2xl font-medium text-[#F5F5F5] md:text-3xl">
                  {step.title}
                </h3>
                <p className="mb-6 max-w-2xl leading-relaxed text-[#8A8A90]">
                  {step.body}
                </p>
                <div className="flex flex-wrap gap-3">
                  {step.features.map((feature) => (
                    <div
                      key={feature.label}
                      className="inline-flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                    >
                      <feature.icon
                        className="h-4 w-4 shrink-0 text-[#8A8A90]"
                        aria-hidden="true"
                      />
                      <span className="text-sm text-[#F5F5F5]">{feature.label}</span>
                      <span className="hidden text-xs text-[#8A8A90] sm:inline">
                        {feature.hint}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            {index < steps.length - 1 && (
              <div className="my-5 flex flex-col items-center" aria-hidden="true">
                <div className="h-6 w-px bg-white/15" />
                <ChevronDown className="h-4 w-4 text-[#8A8A90]" />
              </div>
            )}
          </div>
        ))}

        <div className="mt-10 flex justify-center">
          <Link
            to="/downloads"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <Music className="h-4 w-4" aria-hidden="true" />
            Get both apps
          </Link>
        </div>
      </div>
    </section>
  )
}
