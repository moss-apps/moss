import {
  useRef,
  useLayoutEffect,
  useCallback,
  useState,
  useEffect,
} from "react";
import { motion, AnimatePresence, wrap } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMossStore } from "@/stores/useMossStore";
import { useViewportSize } from "@/hooks/useViewportSize";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MockupLoader } from "./MockupLoader";

gsap.registerPlugin(ScrollTrigger);

export interface DiagonalMockupShowcaseProps {
  id: string;
  appName: string;
  logoSrc: string;
  headerLabel: string;
  infoText: string;
  mockups: string[];
  screenNames: string[];
  callouts: Array<{ title: string; description: string }>;
}

/* ------------------------------------------------------------------ */
/*  Desktop position tables                                            */
/* ------------------------------------------------------------------ */

const POSITIONS = [
  { left: 18, top: 6 },
  { left: 28, top: 12 },
  { left: 38, top: 20 },
  { left: 48, top: 26 },
  { left: 58, top: 32 },
  { left: 70, top: 38 },
];

/** Callouts sit in the negative space adjacent to their paired mockup */
const CALLOUT_POSITIONS = [
  { right: 4, top: 8 },
  { right: 4, top: 16 },
  { left: 4, top: 26 },
  { right: 4, top: 34 },
  { left: 4, top: 44 },
  { left: 4, top: 52 },
];

/* ------------------------------------------------------------------ */
/*  Compact position table — anchors the diagonal for narrow screens   */
/* ------------------------------------------------------------------ */

const COMPACT_POSITIONS = [
  { left: 18.5, top: 13 },
  { left: 26, top: 18 },
  { left: 33.5, top: 23.5 },
  { left: 41, top: 29 },
  { left: 48.5, top: 34 },
  { left: 56, top: 38.5 },
];

/** Below this width the section switches to the touch carousel */
const SHOWCASE_MIN_WIDTH = 1024;
/** Width at which the desktop composition reaches its full spread */
const SHOWCASE_MAX_WIDTH = 1920;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Which side each callout sits on */
const CALLOUT_SIDES = [
  "right",
  "right",
  "left",
  "right",
  "left",
  "left",
] as const;

/* ------------------------------------------------------------------ */
/*  Static layout (reduced-motion / perf-mode) — 3 left, 3 right       */
/* ------------------------------------------------------------------ */

const STATIC_CALLOUT_POSITIONS = [
  { left: 3, top: 14 },
  { left: 3, top: 36 },
  { left: 3, top: 58 },
  { right: 3, top: 14 },
  { right: 3, top: 36 },
  { right: 3, top: 58 },
];

const STATIC_CALLOUT_SIDES = [
  "left",
  "left",
  "left",
  "right",
  "right",
  "right",
] as const;

/* ------------------------------------------------------------------ */
/*  Three-band depth system                                            */
/* ------------------------------------------------------------------ */

function getDepthBand(i: number) {
  if (i < 2) return { opacity: 0.72, blur: 0.75, scale: 0.74 };
  if (i < 4) return { opacity: 0.88, blur: 0.25, scale: 0.87 };
  return { opacity: 1.0, blur: 0, scale: 1.0 };
}

const MOCKUP_STEP = 0.22;
const MOCKUP_REVEAL_DURATION = 0.32;
const CALLOUT_FADE_DURATION = 0.08;
const CALLOUT_HOLD_DURATION = 0.34;

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function DiagonalMockupShowcase({
  id,
  appName,
  logoSrc,
  headerLabel,
  infoText,
  mockups,
  screenNames,
  callouts,
}: DiagonalMockupShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mockupRefs = useRef<(HTMLDivElement | null)[]>([]);
  const calloutRefs = useRef<(HTMLDivElement | null)[]>([]);
  const logoRef = useRef<HTMLDivElement | null>(null);

  const { width: viewportWidth } = useViewportSize();
  const performanceMode = useMossStore((s) => s.performanceMode);
  const reducedMotion = useMossStore((s) => s.reducedMotion);

  const isCompact = viewportWidth < SHOWCASE_MIN_WIDTH;
  const disableChoreography = isCompact || performanceMode || reducedMotion;

  /* GSAP pin + scrub (desktop only, motion enabled) */
  useLayoutEffect(() => {
    if (disableChoreography) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=1400%",
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
        },
      });

      /* Logo: start centered + enlarged, settle to top-left corner */
      const logoEl = logoRef.current;
      if (logoEl) {
        tl.fromTo(
          logoEl,
          {
            x: "35vw",
            y: "32vh",
            scale: 3.5,
            opacity: 0,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            duration: 0.12,
          },
          0,
        );
      }

      mockupRefs.current.forEach((el, i) => {
        if (!el) return;
        const band = getDepthBand(i);
        const start = i * MOCKUP_STEP;

        /* Varied entrance vectors — all drift in from upper-left quadrant */
        const entranceX = -35 + (i % 3) * 6;
        const entranceY = -22 + (i % 3) * 10;
        const entranceBlur = band.blur + 1;

        tl.fromTo(
          el,
          {
            x: `${entranceX}vw`,
            y: `${entranceY}vh`,
            opacity: 0,
            scale: band.scale * 0.82,
            filter: `blur(${entranceBlur}px)`,
          },
          {
            x: 0,
            y: 0,
            opacity: band.opacity,
            scale: band.scale,
            filter: band.blur > 0 ? `blur(${band.blur}px)` : "none",
            ease: "none",
            duration: MOCKUP_REVEAL_DURATION,
          },
          start,
        );
      });

      calloutRefs.current.forEach((el, i) => {
        if (!el) return;
        const fadeIn = i * MOCKUP_STEP + 0.1;
        const fadeOut = fadeIn + CALLOUT_HOLD_DURATION;

        /* Fade in when mockup becomes focal */
        tl.fromTo(
          el,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, ease: "none", duration: CALLOUT_FADE_DURATION },
          fadeIn,
        );

        /* Fade out after a longer read window as the next screen takes focus */
        if (i < callouts.length - 1) {
          tl.to(
            el,
            {
              opacity: 0,
              y: -8,
              ease: "none",
              duration: CALLOUT_FADE_DURATION,
            },
            fadeOut,
          );
        }
      });
    }, section);

    return () => ctx.revert();
  }, [disableChoreography, mockups.length, callouts.length]);

  const setMockupRef = useCallback((el: HTMLDivElement | null, i: number) => {
    mockupRefs.current[i] = el;
  }, []);

  const setCalloutRef = useCallback((el: HTMLDivElement | null, i: number) => {
    calloutRefs.current[i] = el;
  }, []);

  const layoutT = smoothstep(
    clamp01(
      (viewportWidth - SHOWCASE_MIN_WIDTH) /
        (SHOWCASE_MAX_WIDTH - SHOWCASE_MIN_WIDTH),
    ),
  );

  const positions = POSITIONS.map((full, i) => {
    const compact = COMPACT_POSITIONS[i];
    return {
      left: lerp(compact.left, full.left, layoutT),
      top: lerp(compact.top, full.top, layoutT),
    };
  });

  /* ---------------------------------------------------------------- */
  /*  Mobile carousel helper state                                     */
  /* ---------------------------------------------------------------- */
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const carouselIndex = wrap(0, mockups.length, page);

  /* Image loading state for mobile carousel */
  const [loadedImages, setLoadedImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!isCompact) return;
    mockups.forEach((src, i) => {
      const img = new Image();
      img.onload = () => setLoadedImages((prev) => ({ ...prev, [i]: true }));
      img.src = src;
    });
  }, [isCompact, mockups]);

  const swipeThreshold = 50;
  const swipePower = (offset: number, velocity: number) =>
    Math.abs(offset) * velocity;

  const paginate = useCallback((delta: number) => {
    setDirection(delta >= 0 ? 1 : -1);
    setPage((p) => p + delta);
  }, []);

  /* ---------------------------------------------------------------- */
  /*  Mobile carousel render                                           */
  /* ---------------------------------------------------------------- */
  if (isCompact) {
    return (
      <section id={id} className="relative py-20 md:py-24 px-4 sm:px-6">
        <div className="max-w-lg md:max-w-xl mx-auto">
          {/* Header */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: reducedMotion ? 0 : 0.5 }}
            className="mb-14 text-center relative z-10"
          >
            <div className="text-sm font-sans font-medium text-ink-muted mb-3">
              {headerLabel}
            </div>
          </motion.div>

          {/* Logo — behind mockup, raised up, with fade gradient */}
          <div className="absolute top-5 left-0 right-0 flex justify-center pointer-events-none select-none z-0">
            <div className="relative">
              <img
                src={logoSrc}
                alt=""
                className="h-72 md:h-80 metallic-paint opacity-30"
              />
              {/* Gradient overlay: transparent at bottom, 70% black at top */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, transparent 0%, rgba(10,10,11,0.7) 100%)",
                }}
              />
            </div>
          </div>

          {/* Carousel */}
          <div
            className="relative z-10"
            role="region"
            aria-roledescription="carousel"
            aria-label={`${appName} screens`}
          >
            {/* Slides viewport */}
            <div className="relative overflow-hidden">
              <p className="sr-only" aria-live="polite">
                {screenNames[carouselIndex]}, screen {carouselIndex + 1} of {mockups.length}
              </p>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={carouselIndex}
                  initial={reducedMotion ? false : { opacity: 0, x: direction * 80 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -direction * 80 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.35,
                    ease: [0.25, 0.15, 0.0, 1.0],
                  }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.15}
                  onDragEnd={(_, { offset, velocity }) => {
                    const swipe = swipePower(offset.x, velocity.x);
                    if (swipe < -swipeThreshold) paginate(1);
                    else if (swipe > swipeThreshold) paginate(-1);
                  }}
                  className="flex flex-col items-center gap-3 touch-pan-y"
                >
                  <div className="text-sm font-sans font-medium text-[#8A8A90]">
                    {screenNames[carouselIndex]}
                  </div>
                  <div className="relative w-full max-w-[220px] md:max-w-[260px]">
                    <div
                      className={`transition-opacity duration-300 ${
                        loadedImages[carouselIndex]
                          ? "opacity-100"
                          : "opacity-0"
                      }`}
                    >
                      <img
                        src={mockups[carouselIndex]}
                        alt={`${appName} screen ${carouselIndex + 1}`}
                        className="w-full rounded-[2px] border border-[rgba(255,255,255,0.12)] select-none"
                        width={520}
                        height={1020}
                        draggable={false}
                      />
                    </div>
                    {!loadedImages[carouselIndex] && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <MockupLoader />
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Nav arrows */}
            {mockups.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => paginate(-1)}
                  className="absolute left-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full glass text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  aria-label="Previous screen"
                >
                  <ChevronLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => paginate(1)}
                  className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full glass text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  aria-label="Next screen"
                >
                  <ChevronRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </>
            )}

            {/* Dot indicator */}
            {mockups.length > 1 && (
              <div className="mt-2 flex items-center justify-center gap-0">
                {mockups.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setDirection(i >= carouselIndex ? 1 : -1);
                      setPage(i);
                    }}
                    className="flex h-11 w-8 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    aria-label={`Go to screen ${i + 1}: ${screenNames[i] ?? ""}`}
                    aria-current={i === carouselIndex ? "true" : undefined}
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-colors ${
                        i === carouselIndex
                          ? "w-5 bg-[var(--accent)]"
                          : "w-1.5 bg-white/25"
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Text description below carousel */}
          {callouts[carouselIndex] && (
            <motion.div
              key={`desc-${carouselIndex}`}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.3 }}
              className="mt-4 text-center max-w-[280px] md:max-w-[340px] mx-auto"
            >
              <h4 className="font-display text-base text-ink mb-1.5">
                <span className="mr-2 font-mono text-xs text-ink-faint">
                  {String(carouselIndex + 1).padStart(2, "0")}
                </span>
                {callouts[carouselIndex].title}
              </h4>
              <p className="text-sm text-ink-muted leading-relaxed">
                {callouts[carouselIndex].description}
              </p>
            </motion.div>
          )}

          {/* Info block */}
          <div className="mt-12 border-t border-white/10 pt-6 text-center">
            <p className="text-sm font-sans font-medium text-ink-muted">{infoText}</p>
          </div>
        </div>
      </section>
    );
  }

  /* ---------------------------------------------------------------- */
  /*  Desktop render (static when reduced-motion / perf-mode)          */
  /* ---------------------------------------------------------------- */
  return (
    <section
      ref={sectionRef}
      id={id}
      className="relative h-svh min-h-[600px] overflow-hidden"
    >
      {/* Faint dot-grid background */}
      <div className="absolute inset-0 dot-pattern opacity-[0.04]" />

      {/* Brutalist frame — hairline border */}
      <div className="absolute inset-3 md:inset-4 border border-[rgba(255,255,255,0.08)] pointer-events-none z-0" />

      {/* Vertical column guides — 1/12 grid */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {Array.from({ length: 11 }).map((_, i) => (
          <div
            key={i}
            className="absolute top-0 bottom-0 w-px bg-[rgba(255,255,255,0.08)]"
            style={{ left: `${((i + 1) / 12) * 100}%` }}
          />
        ))}
      </div>

      {/* Brutalist header — animates from center to corner */}
      <div
        ref={logoRef}
        className="absolute top-[clamp(16px,3.5vh,32px)] left-[clamp(16px,2.5vw,32px)] z-20"
        style={{
          opacity: disableChoreography ? undefined : 0,
          willChange: disableChoreography ? undefined : "transform, opacity",
        }}
      >
        <div className="text-[clamp(11px,0.8vw,14px)] font-sans font-medium text-[var(--accent)] mb-2">
          {headerLabel}
        </div>
        <img
          src={logoSrc}
          alt={appName}
          className="h-[clamp(28px,min(3vw,4.5vh),48px)] metallic-paint"
        />
      </div>

      {/* Mockups — positioned along diagonal with three-band depth */}
      {mockups.map((src, i) => {
        const pos = positions[i];

        return (
          <div
            key={i}
            ref={(el) => setMockupRef(el, i)}
            className="absolute w-[clamp(112px,min(15vw,24vh),260px)]"
            style={{
              left: `${pos.left}%`,
              top: `${pos.top}%`,
              zIndex: i + 1,
              willChange: disableChoreography
                ? undefined
                : "transform, opacity, filter",
              opacity: disableChoreography ? 1 : 0,
              transform: undefined,
              filter: undefined,
            }}
          >
            {/* Metadata label */}
            <div className="text-[clamp(11px,0.75vw,14px)] font-sans font-medium text-[#8A8A90] mb-1 whitespace-nowrap">
              {screenNames[i]}
            </div>
            <img
              src={src}
              alt={`${appName} screen ${i + 1}`}
              className="w-full h-auto rounded-[2px] border border-[rgba(255,255,255,0.12)]"
              loading={i < 3 ? "eager" : "lazy"}
              decoding="async"
            />
          </div>
        );
      })}

      {/* Floating text callouts — paired 1:1 with mockups */}
      {callouts.map((callout, i) => {
        const side = disableChoreography
          ? STATIC_CALLOUT_SIDES[i]
          : CALLOUT_SIDES[i];
        const leaderClass =
          side === "right" ? "callout-leader-left" : "callout-leader-right";

        const posStyle = disableChoreography
          ? STATIC_CALLOUT_POSITIONS[i].left !== undefined
            ? {
                left: `${STATIC_CALLOUT_POSITIONS[i].left}%`,
                top: `${STATIC_CALLOUT_POSITIONS[i].top}%`,
              }
            : {
                right: `${STATIC_CALLOUT_POSITIONS[i].right}%`,
                top: `${STATIC_CALLOUT_POSITIONS[i].top}%`,
              }
          : CALLOUT_POSITIONS[i].left !== undefined
            ? {
                left: `${CALLOUT_POSITIONS[i].left}%`,
                top: `${CALLOUT_POSITIONS[i].top}%`,
              }
            : {
                right: `${CALLOUT_POSITIONS[i].right}%`,
                top: `${CALLOUT_POSITIONS[i].top}%`,
              };

        return (
          <div
            key={`callout-${i}`}
            ref={(el) => setCalloutRef(el, i)}
            className={`absolute glass rounded-[2px] p-[clamp(10px,1.1vw,16px)] max-w-[clamp(150px,15.5vw,240px)] ${leaderClass}`}
            style={{
              ...posStyle,
              zIndex: 30,
              opacity: disableChoreography ? 1 : 0,
            }}
          >
            {/* Halftone dot texture inside callout */}
            <div
              className="absolute inset-0 rounded-[2px] pointer-events-none"
              style={{
                backgroundImage:
                  "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)",
                backgroundSize: "6px 6px",
              }}
            />
            <div className="relative z-10">
              <h4 className="text-[clamp(12px,0.85vw,14px)] font-sans font-medium text-[#F5F5F5] mb-1">
                {callout.title}
              </h4>
              <p className="text-[clamp(11px,0.72vw,12px)] text-[#8A8A90] leading-relaxed">
                {callout.description}
              </p>
            </div>
          </div>
        );
      })}

      {/* Brutalist info block — anchored bottom-left of frame */}
      <div className="absolute bottom-[clamp(16px,3.5vh,32px)] left-[clamp(16px,2.5vw,32px)] z-20">
        <p className="text-[clamp(11px,0.8vw,14px)] font-sans font-medium text-[#8A8A90]">
          {infoText}
        </p>
      </div>
    </section>
  );
}
