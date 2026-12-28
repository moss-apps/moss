import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import { motion } from "framer-motion"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  ArrowLeft,
  AlertCircle,
  Loader2,
  Calendar,
  Pin,
} from "lucide-react"
import { PlasmaWave } from "@/components/PlasmaWave"
import { useAnnouncement, useAnnouncements } from "@/hooks/useAnnouncements"
import {
  getTagMeta,
  getAppMeta,
  formatDate,
  type Announcement,
} from "@/lib/announcements"
import { ImageSlideshow } from "@/components/ImageSlideshow"
import { AnnouncementAttachments } from "@/pages/Announcements"

function ScrollProgress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max =
          document.documentElement.scrollHeight - window.innerHeight
        setP(max > 0 ? window.scrollY / max : 0)
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-0.5 pointer-events-none">
      <div
        className="h-full w-full origin-left will-change-transform"
        style={{ transform: `scaleX(${p})`, background: "var(--accent)" }}
      />
    </div>
  )
}

function AnnouncementTOC({
  items,
  currentId,
}: {
  items: Announcement[]
  currentId?: string
}) {
  return (
    <nav className="space-y-1">
      <p className="text-label mb-3">Announcements</p>
      {items.map((item) => {
        const active = item.id === currentId
        return (
          <Link
            key={item.id}
            to={`/announcements/${item.id}`}
            aria-current={active ? "page" : undefined}
            className={`block min-h-11 rounded-r-md border-l px-3 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
              active
                ? "border-[var(--accent)] bg-white/[0.04] text-[#F5F5F5]"
                : "border-white/10 text-[#8A8A90] hover:border-white/25 hover:text-[#F5F5F5]"
            }`}
          >
            <span className="line-clamp-2 leading-snug">{item.title}</span>
            <span className="mt-1 block font-mono text-xs opacity-75">
              {formatDate(item.date)}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}

function AnnouncementHeader({ item }: { item: Announcement }) {
  const tagMeta = getTagMeta(item.tag)
  const appMeta = getAppMeta(item.app)
  return (
    <div className="max-w-3xl mx-auto">
      <Link
        to="/announcements"
        className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-[#8A8A90] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        All announcements
      </Link>
      <motion.h1
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="mb-5 font-display text-4xl font-medium leading-[1.08] tracking-tight text-[#F5F5F5] sm:text-5xl md:text-6xl"
      >
        {item.title}
      </motion.h1>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="font-mono text-xs" style={{ color: tagMeta.color }}>
          {tagMeta.label}
        </span>
        {item.pinned && (
          <span className="inline-flex items-center gap-1.5 text-xs text-[#8A8A90]">
            <Pin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            Pinned
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 text-xs text-[#8A8A90]">
          <Calendar className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          {formatDate(item.date)}
        </span>
        {appMeta.logo && (
          <span className="inline-flex items-center gap-1.5 text-xs text-[#8A8A90]">
            <img src={appMeta.logo} alt="" className="h-3.5 w-3.5" />
            {appMeta.label}
          </span>
        )}
      </div>
    </div>
  )
}

function AnnouncementBody({ item }: { item: Announcement }) {
  const images = item.attachments?.filter((a) => a.kind === "image") ?? []
  const rest = item.attachments?.filter((a) => a.kind !== "image") ?? []

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {images.length > 0 && <ImageSlideshow images={images} className="mb-8" />}

      {item.body && (
        <div className="changelog-prose">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ ...props }) => (
                <a {...props} target="_blank" rel="noopener noreferrer" />
              ),
            }}
          >
            {item.body}
          </ReactMarkdown>
        </div>
      )}

      <AnnouncementAttachments items={rest} />
    </motion.div>
  )
}

export function AnnouncementDetail() {
  const params = useParams<{ id?: string }>()
  const { item, isLoading, error, configured } = useAnnouncement(params.id)
  const { items } = useAnnouncements()

  return (
    <main className="relative min-h-screen pt-28 sm:pt-32 pb-20 px-4 sm:px-6 bg-[#0A0A0B]">
      <ScrollProgress />
      <title>
        {item
          ? `${item.title} — Moss Laboratories`
          : "Announcement — Moss Laboratories"}
      </title>
      <meta
        name="description"
        content={
          item
            ? item.body.slice(0, 160).replace(/\s+/g, " ").trim()
            : "An announcement from the Moss ecosystem."
        }
      />

      {/* Plasma wave — upper part of the background, fading into #0A0A0B */}
      <PlasmaWave />

      <div className="relative z-10 mx-auto max-w-5xl">
        {isLoading && (
          <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-4 py-24">
            <Loader2 className="h-7 w-7 animate-spin text-[var(--accent)]" aria-hidden="true" />
            <p className="text-sm text-[#8A8A90]">Loading announcement…</p>
          </div>
        )}

        {!isLoading && (error || (!item && configured)) && (
          <div className="mx-auto max-w-3xl rounded-xl border border-white/10 bg-white/[0.02] p-6 text-center sm:p-8">
            <AlertCircle className="mx-auto mb-4 h-8 w-8 text-red-400" aria-hidden="true" />
            {error ? (
              <>
                <h2 className="mb-2 font-display text-xl font-medium text-[#F5F5F5]">
                  Could not load announcement
                </h2>
                <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-[#8A8A90]">
                  The announcement service may be temporarily unavailable. Try
                  again in a moment.
                </p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  Retry
                </button>
              </>
            ) : (
              <>
                <h2 className="mb-2 font-display text-xl font-medium text-[#F5F5F5]">
                  Announcement not found
                </h2>
                <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-[#8A8A90]">
                  This announcement may have been removed or is no longer
                  published.
                </p>
                <Link
                  to="/announcements"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  Browse announcements
                </Link>
              </>
            )}
          </div>
        )}

        {!isLoading && !configured && (
          <div className="mx-auto max-w-3xl rounded-xl border border-white/10 bg-white/[0.02] p-6 text-center sm:p-8">
            <p className="text-[#8A8A90]">Announcements are not configured.</p>
          </div>
        )}

        {!isLoading && !error && item && (
          <>
            <AnnouncementHeader item={item} />
            {/* Reading area — lowered; TOC top aligns with the picture */}
            <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12 mt-16">
              <aside className="hidden lg:block">
                <div className="sticky top-32 max-h-[calc(100vh-9rem)] overflow-y-auto custom-scrollbar pr-1">
                  <AnnouncementTOC items={items} currentId={params.id} />
                </div>
              </aside>
              <div className="min-w-0">
                <AnnouncementBody item={item} />
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
