import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { attachmentUrl, type Attachment } from "@/lib/announcements"
import { useMossStore } from "@/stores/useMossStore"

// ponytail: native scroll-snap + pointer drag — no carousel lib, survives touch + mouse drag
export function ImageSlideshow({
  images,
  className = "",
}: {
  images: Attachment[]
  className?: string
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useMossStore((s) => s.reducedMotion)
  const [index, setIndex] = useState(0)
  const isDragging = useRef(false)
  const startX = useRef(0)
  const startScrollLeft = useRef(0)

  const go = useCallback(
    (next: number) => {
      const el = scrollerRef.current
      if (!el) return
      const clamped = Math.max(0, Math.min(next, images.length - 1))
      el.scrollTo({
        left: clamped * el.clientWidth,
        behavior: reducedMotion ? "auto" : "smooth",
      })
    },
    [images.length, reducedMotion],
  )

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const w = el.clientWidth || 1
        const idx = Math.round(el.scrollLeft / w)
        setIndex(Math.max(0, Math.min(idx, images.length - 1)))
      })
    }
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      el.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(raf)
    }
  }, [images.length])

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return
    const el = scrollerRef.current
    if (!el) return
    isDragging.current = true
    startX.current = e.clientX
    startScrollLeft.current = el.scrollLeft
    ;(e.target as Element).setPointerCapture(e.pointerId)
    el.style.scrollSnapType = "none"
    el.style.scrollBehavior = "auto"
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || e.pointerType !== "mouse") return
    const el = scrollerRef.current
    if (!el) return
    const dx = e.clientX - startX.current
    el.scrollLeft = startScrollLeft.current - dx
  }
  const endDrag = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !isDragging.current) return
    isDragging.current = false
    const el = scrollerRef.current
    if (!el) return
    el.style.scrollSnapType = ""
    el.style.scrollBehavior = ""
    const w = el.clientWidth || 1
    const idx = Math.round(el.scrollLeft / w)
    go(idx)
    try {
      ;(e.target as Element).releasePointerCapture(e.pointerId)
    } catch {
      /* pointer may already be released */
    }
  }

  if (images.length === 0) return null
  if (images.length === 1) {
    const a = images[0]
    return (
      <img
        src={attachmentUrl(a)}
        alt={a.name}
        loading="lazy"
        className={`w-full h-auto border border-white/10 rounded-xl ${className}`}
      />
    )
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`Image gallery with ${images.length} images`}
      className={`relative overflow-hidden rounded-xl border border-white/10 group select-none ${className}`}
    >
      <div
        ref={scrollerRef}
        className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden scroll-smooth touch-pan-y"
        style={{ scrollbarWidth: "none", touchAction: "pan-y" } as React.CSSProperties}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        tabIndex={0}
        aria-live="polite"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault()
            go(index - 1)
          }
          if (e.key === "ArrowRight") {
            e.preventDefault()
            go(index + 1)
          }
        }}
      >
        {images.map((a) => (
          <div key={a.path} className="min-w-full snap-center snap-always">
            <img
              src={attachmentUrl(a)}
              alt={a.name}
              loading="lazy"
              draggable={false}
              className="w-full h-auto object-cover pointer-events-none"
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        aria-label="Previous image"
        onClick={() => go(index - 1)}
        disabled={index === 0}
        className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-black/60 text-white opacity-80 backdrop-blur-sm transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-0 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
      >
        <ChevronLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Next image"
        onClick={() => go(index + 1)}
        disabled={index === images.length - 1}
        className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-black/60 text-white opacity-80 backdrop-blur-sm transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-0 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
      >
        <ChevronRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      </button>

      <div className="absolute bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-black/60 px-2 backdrop-blur-sm">
        <div className="flex items-center" role="tablist" aria-label="Image navigation">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-label={`Go to image ${i + 1} of ${images.length}`}
              aria-selected={i === index}
              onClick={() => go(i)}
              className="flex h-11 w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
            >
              <span
                className={`block h-1.5 rounded-full transition-colors ${i === index ? "w-5 bg-white" : "w-1.5 bg-white/40"}`}
              />
            </button>
          ))}
        </div>
        <span className="pr-1 text-xs font-mono text-white/75 tabular-nums">
          {index + 1} / {images.length}
        </span>
      </div>
    </div>
  )
}
