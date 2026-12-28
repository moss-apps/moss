import { Link } from "react-router"
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Loader2,
  Calendar,
  Pin,
  FileText,
} from "lucide-react"
import { ImageSlideshow } from "@/components/ImageSlideshow"
import { PlasmaWave } from "@/components/PlasmaWave"
import { useAnnouncements } from "@/hooks/useAnnouncements"
import {
  getTagMeta,
  getAppMeta,
  attachmentUrl,
  excerpt,
  formatDate,
  type Announcement,
  type Attachment,
} from "@/lib/announcements"

const cardClass = "rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:p-6"

const backLink =
  "mb-6 inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-[#8A8A90] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

const neutralButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

export function AnnouncementAttachments({ items }: { items: Attachment[] }) {
  if (!items || items.length === 0) return null
  const images = items.filter((a) => a.kind === "image")
  const videos = items.filter((a) => a.kind === "video")
  const files = items.filter((a) => a.kind === "file")
  return (
    <div className="mt-4 space-y-3">
      {images.length === 1 && (
        <div className="grid grid-cols-1 gap-2 sm:max-w-md">
          {images.map((a) => (
            <a
              key={a.path}
              href={attachmentUrl(a)}
              target="_blank"
              rel="noopener noreferrer"
              className="overflow-hidden rounded-lg border border-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <img
                src={attachmentUrl(a)}
                alt={a.name}
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
            </a>
          ))}
        </div>
      )}
      {images.length >= 2 && <ImageSlideshow images={images} />}
      {videos.map((a) => (
        <video
          key={a.path}
          src={attachmentUrl(a)}
          controls
          className="w-full rounded-lg border border-white/10"
        />
      ))}
      {files.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {files.map((a) => (
            <li key={a.path}>
              <a
                href={attachmentUrl(a, true)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-3 text-xs text-[#8A8A90] transition-colors hover:border-white/20 hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <FileText className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                {a.name}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function AnnouncementCard({ item }: { item: Announcement }) {
  const tagMeta = getTagMeta(item.tag)
  const appMeta = getAppMeta(item.app)

  return (
    <article className={cardClass}>
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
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

      <h2 className="mb-3 font-display text-xl font-medium tracking-tight text-[#F5F5F5] sm:text-2xl">
        <Link
          to={`/announcements/${item.id}`}
          className="rounded-sm transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          {item.title}
        </Link>
      </h2>

      {item.body && (
        <p className="line-clamp-3 text-sm leading-relaxed text-[#8A8A90]">
          {excerpt(item.body)}
        </p>
      )}

      <div className="mt-3">
        <Link
          to={`/announcements/${item.id}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm text-[var(--accent)] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          Read more
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>

      <AnnouncementAttachments items={item.attachments ?? []} />
    </article>
  )
}

export function Announcements() {
  const { items, isLoading, error, configured } = useAnnouncements()

  return (
    <main className="relative pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-screen bg-[#0A0A0B]">
      <title>Announcements — Moss Laboratories</title>
      <meta
        name="description"
        content="Latest announcements and updates from the Moss ecosystem."
      />
      <PlasmaWave />
      <div className="relative z-10 max-w-3xl mx-auto">
        <Link to="/" className={backLink}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Back to Moss
        </Link>

        <div className="mb-8 sm:mb-10">
          <h1 className="mb-3 font-display text-4xl font-medium tracking-tight text-[#F5F5F5] sm:text-5xl">
            Announcements
          </h1>
          <p className="max-w-xl leading-relaxed text-[#8A8A90]">
            Release notes, project updates and notices from Moss.
          </p>
        </div>

        {!configured && !isLoading && (
          <div className={`${cardClass} text-center`}>
            <p className="text-[#8A8A90]">Announcements are not configured.</p>
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center gap-4 py-24">
            <Loader2 className="h-7 w-7 animate-spin text-[var(--accent)]" aria-hidden="true" />
            <p className="text-sm text-[#8A8A90]">Loading announcements…</p>
          </div>
        )}

        {!isLoading && error && (
          <div className={`${cardClass} text-center`}>
            <AlertCircle className="mx-auto mb-4 h-8 w-8 text-red-400" aria-hidden="true" />
            <h2 className="mb-2 font-display text-xl font-medium text-[#F5F5F5]">
              Could not load announcements
            </h2>
            <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-[#8A8A90]">
              The announcement service may be temporarily unavailable. Try
              again in a moment.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={neutralButton}
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !error && configured && items.length === 0 && (
          <div className={`${cardClass} text-center`}>
            <p className="text-[#8A8A90]">No announcements yet.</p>
          </div>
        )}

        {!isLoading && !error && items.length > 0 && (
          <div className="space-y-4">
            {items.map((item) => (
              <AnnouncementCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
