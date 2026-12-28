import { Link, useLocation } from "react-router"
import { motion } from "framer-motion"
import { ArrowLeft, CornerDownLeft, Search } from "lucide-react"
import { PlasmaWave } from "@/components/PlasmaWave"

const SUGGESTED_LINKS = [
  { label: "Ecosystem", href: "/#ecosystem" },
  { label: "Flick", href: "/flick" },
  { label: "Latch", href: "/latch" },
  { label: "Downloads", href: "/downloads" },
  { label: "Changelog", href: "/changelog" },
  { label: "Announcements", href: "/announcements" },
]

export function NotFound() {
  const { pathname } = useLocation()

  return (
    <main className="relative min-h-screen pt-28 sm:pt-32 pb-20 px-4 sm:px-6 bg-[#0A0A0B] flex flex-col">
      <title>404 — Page Not Found — Moss Laboratories</title>
      <meta
        name="description"
        content="The page you requested does not exist on the Moss Laboratories website."
      />
      <meta name="robots" content="noindex, nofollow" />

      <PlasmaWave />

      <div className="relative z-10 w-full max-w-3xl mx-auto my-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="text-center"
        >
          {/* Request readout */}
          <div className="mb-8 inline-flex max-w-full items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 font-mono text-xs sm:gap-3 sm:px-4">
            <span className="text-[#8A8A90]">GET</span>
            <span className="max-w-[40vw] truncate text-[#F5F5F5] sm:max-w-xs">
              {pathname}
            </span>
            <span className="font-medium text-red-400">404</span>
          </div>

          <p className="text-label mb-4">Status 404 · Not Found</p>
          <h1
            className="font-display font-medium tracking-tighter leading-none text-[#F5F5F5] mb-6 select-none"
            style={{ fontSize: "clamp(5rem, 22vw, 11rem)" }}
          >
            4
            <span className="text-[var(--accent)]">0</span>
            4
          </h1>
          <p className="mx-auto mb-10 max-w-md leading-relaxed text-[#8A8A90]">
            This page does not exist. The link may be broken, or the page was
            moved.
          </p>

          <div className="mb-14 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[#0A0A0B] transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F5F5]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              Back to home
            </Link>
            <Link
              to="/search"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <Search className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              Search the site
            </Link>
          </div>

          {/* Suggested routes */}
          <div className="mx-auto max-w-xl border-t border-white/10 pt-8">
            <p className="text-label mb-3">Try one of these</p>
            <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
              {SUGGESTED_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 font-mono text-xs text-[#8A8A90] transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <CornerDownLeft className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
