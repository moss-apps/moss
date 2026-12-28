import { Component, type ReactNode } from "react"
import { Link } from "react-router"
import { motion, AnimatePresence } from "framer-motion"
import { X, Megaphone, ChevronRight } from "lucide-react"
import { useLatestAnnouncement } from "@/hooks/useAnnouncements"
import { getTagMeta } from "@/lib/announcements"
import { useMossStore } from "@/stores/useMossStore"

// A malformed banner must never take down the shared navigation and route tree.
class BannerErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    console.error("[announcement-banner]", error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function AnnouncementBannerContent() {
  const { item, configured } = useLatestAnnouncement()
  const dismissedId = useMossStore((s) => s.dismissedAnnouncementId)
  const setDismissedId = useMossStore((s) => s.setDismissedAnnouncementId)

  const visible = configured && item && item.id !== dismissedId

  return (
    <AnimatePresence>
      {visible && item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
          style={{ backgroundColor: "var(--accent)" }}
        >
          <div className="mx-auto flex max-w-7xl items-center gap-2 border-b border-black/10 px-4 sm:gap-3 sm:px-6">
            <Megaphone
              className="h-4 w-4 shrink-0 text-[#0A0A0B]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="hidden shrink-0 text-xs text-[#0A0A0B]/75 sm:inline">
                {getTagMeta(item.tag).label}
              </span>
              <span className="truncate py-2 text-sm font-medium text-[#0A0A0B]">
                {item.title}
              </span>
              <Link
                to={`/announcements/${item.id}`}
                className="ml-auto hidden min-h-11 shrink-0 items-center rounded-md text-xs font-medium text-[#0A0A0B] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0B] sm:inline-flex"
              >
                Read more
              </Link>
            </div>
            <Link
              to={`/announcements/${item.id}`}
              aria-label="Read announcement"
              className="inline-flex h-11 w-9 shrink-0 items-center justify-center rounded-md text-[#0A0A0B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0B] sm:hidden"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setDismissedId(item.id)}
              className="inline-flex h-11 w-9 shrink-0 items-center justify-center rounded-md text-[#0A0A0B]/75 transition-colors hover:text-[#0A0A0B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A0A0B]"
              aria-label="Dismiss announcement"
            >
              <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function AnnouncementBanner() {
  return (
    <BannerErrorBoundary>
      <AnnouncementBannerContent />
    </BannerErrorBoundary>
  )
}
