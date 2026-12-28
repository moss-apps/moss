import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Link, useLocation } from "react-router"
import { motion, AnimatePresence } from "framer-motion"
import { accentMap, useMossStore, type AccentColor } from "@/stores/useMossStore"
import { Menu, X, Gauge, Palette, RefreshCw, Search } from "lucide-react"

const accentOptions: { key: AccentColor; label: string }[] = [
  { key: "teal", label: "Teal" },
  { key: "blue", label: "Blue" },
  { key: "purple", label: "Purple" },
  { key: "pink", label: "Pink" },
  { key: "red", label: "Red" },
  { key: "orange", label: "Orange" },
  { key: "green", label: "Green" },
  { key: "gunmetal", label: "Gunmetal" },
]

const controlClass =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

export function Navigation() {
  const [open, setOpen] = useState(false)
  const [showAccentPicker, setShowAccentPicker] = useState(false)
  const [showRefreshToast, setShowRefreshToast] = useState(false)
  const accentPickerRef = useRef<HTMLDivElement>(null)
  const accent = useMossStore((s) => s.accent)
  const setAccent = useMossStore((s) => s.setAccent)
  const performanceMode = useMossStore((s) => s.performanceMode)
  const setPerformanceMode = useMossStore((s) => s.setPerformanceMode)

  const togglePerformanceMode = () => {
    setPerformanceMode(!performanceMode)
    setShowRefreshToast(true)
  }

  const location = useLocation()
  const isHome = location.pathname === "/"

  useEffect(() => {
    if (!showAccentPicker) return
    const onPointerDown = (event: PointerEvent) => {
      if (!accentPickerRef.current?.contains(event.target as Node)) {
        setShowAccentPicker(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowAccentPicker(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [showAccentPicker])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open])

  const navLinks = [
    { label: "Ecosystem", href: "/#ecosystem" },
    { label: "Announcements", href: "/announcements", isRoute: true },
    { label: "Changelog", href: "/changelog", isRoute: true },
    { label: "Downloads", href: "/downloads", isRoute: true },
  ]

  return (
    <nav
      aria-label="Main"
      className="nav-glass relative w-full border-b"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6 md:gap-3">
        <Link
          to="/"
          className="flex min-h-11 shrink-0 items-center gap-3 rounded-md pr-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] md:flex-1"
        >
          <img src="/assets/moss_logo.svg" alt="" className="h-7 w-7" />
          <span className="font-display text-sm font-medium tracking-tight text-ink">Moss</span>
        </Link>

        <div className="hidden items-center gap-0.5 md:flex">
          {navLinks.map((link) => {
            const isActive = link.isRoute
              ? location.pathname === link.href
              : isHome && location.hash === link.href.replace("/", "")
            const classes = `${controlClass} ${
              isActive
                ? "bg-[var(--accent)]/12 text-[var(--accent)]"
                : "text-ink-muted hover:bg-white/5 hover:text-ink"
            }`
            return link.isRoute ? (
              <Link
                key={link.href}
                to={link.href}
                aria-current={isActive ? "page" : undefined}
                className={classes}
              >
                {link.label}
              </Link>
            ) : (
              <a key={link.href} href={link.href} className={classes}>
                {link.label}
              </a>
            )
          })}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-0 md:flex-1 md:justify-end">
          <Link
            to="/search"
            aria-label="Search"
            title="Search"
            className={`${controlClass} px-0 text-ink-muted hover:bg-white/5 hover:text-ink`}
          >
            <Search className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </Link>

          <div className="hidden sm:block">
            <button
              type="button"
              onClick={togglePerformanceMode}
              aria-pressed={performanceMode}
              title="Toggle performance mode"
              className={`${controlClass} ${
                performanceMode
                  ? "bg-[var(--accent)]/12 text-[var(--accent)]"
                  : "text-ink-muted hover:bg-white/5 hover:text-ink"
              }`}
            >
              <Gauge className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Performance</span>
            </button>
          </div>

          <div ref={accentPickerRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setShowAccentPicker((value) => !value)}
              aria-expanded={showAccentPicker}
              aria-haspopup="true"
              className={`${controlClass} text-ink-muted hover:bg-white/5 hover:text-ink`}
            >
              <Palette
                className="h-4 w-4"
                strokeWidth={1.5}
                style={{ color: "var(--accent)" }}
                aria-hidden="true"
              />
              <span>Theme</span>
            </button>
            <AnimatePresence>
              {showAccentPicker && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  role="menu"
                  aria-label="Accent color"
                  className="nav-glass absolute right-0 top-full z-10 mt-2 min-w-44 rounded-xl p-1.5 shadow-xl"
                >
                  {accentOptions.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      role="menuitemradio"
                      aria-checked={accent === opt.key}
                      onClick={() => {
                        setAccent(opt.key)
                        setShowAccentPicker(false)
                      }}
                      className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
                        accent === opt.key
                          ? "bg-white/10 text-ink"
                          : "text-ink-muted hover:bg-white/5 hover:text-ink"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: accentMap[opt.key].hex }}
                        aria-hidden="true"
                      />
                      {opt.label}
                      {accent === opt.key ? (
                        <span className="ml-auto text-xs text-ink-muted">Selected</span>
                      ) : null}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={`${controlClass} px-2.5 text-ink-muted hover:bg-white/5 hover:text-ink md:hidden`}
          >
            {open ? (
              <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="nav-glass absolute left-4 right-4 top-full z-10 mt-2 max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-xl shadow-xl md:hidden"
          >
            <div className="space-y-1 p-3">
              {navLinks.map((link) => {
                const isActive = link.isRoute
                  ? location.pathname === link.href
                  : isHome && location.hash === link.href.replace("/", "")
                const classes = `flex min-h-11 items-center rounded-lg px-3 text-sm transition-colors ${
                  isActive
                    ? "bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "text-ink-muted hover:bg-white/5 hover:text-ink"
                }`
                return link.isRoute ? (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={classes}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={classes}
                  >
                    {link.label}
                  </a>
                )
              })}
              <Link
                to="/search"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-ink-muted transition-colors hover:bg-white/5 hover:text-ink"
              >
                <Search className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                Search
              </Link>

              <div className="my-2 border-t border-white/10" />

              <button
                type="button"
                onClick={togglePerformanceMode}
                aria-pressed={performanceMode}
                className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm transition-colors ${
                  performanceMode
                    ? "bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "text-ink-muted hover:bg-white/5 hover:text-ink"
                }`}
              >
                <Gauge className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                Performance mode
                <span className="ml-auto text-xs">{performanceMode ? "On" : "Off"}</span>
              </button>

              <div className="px-3 pb-1 pt-3">
                <div className="mb-2 text-label">Accent color</div>
                <div className="grid grid-cols-4 gap-2">
                  {accentOptions.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setAccent(opt.key)}
                      aria-label={`${opt.label} accent`}
                      aria-pressed={accent === opt.key}
                      className={`flex min-h-11 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        accent === opt.key
                          ? "border-white/40 bg-white/5"
                          : "border-white/10 hover:border-white/20"
                      }`}
                    >
                      <span
                        className="h-5 w-5 rounded-full"
                        style={{ backgroundColor: accentMap[opt.key].hex }}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showRefreshToast &&
        createPortal(
          <AnimatePresence>
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className="nav-glass fixed bottom-4 left-4 right-4 z-[60] max-w-xs rounded-xl border border-white/10 p-4 shadow-xl sm:left-auto sm:right-6"
              style={{ marginBottom: "env(safe-area-inset-bottom)" }}
            >
              <div className="flex items-start gap-3">
                <RefreshCw
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div className="flex-1">
                  <p className="text-sm leading-relaxed text-ink">
                    Performance mode changed. Refresh to apply fully.
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="inline-flex min-h-10 items-center rounded-lg bg-[var(--accent)] px-3 text-sm font-medium text-black transition-opacity hover:opacity-90"
                    >
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRefreshToast(false)}
                      className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-sm text-ink-muted transition-colors hover:text-ink"
                    >
                      Later
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>,
          document.body
        )}
    </nav>
  )
}
