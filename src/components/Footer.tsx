import { Link } from "react-router"
import { Mail, Coffee, Heart, Send, ArrowUpRight } from "lucide-react"

const linkClass =
  "inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

const ecosystemLinks = [
  { label: "Flick", to: "/flick" },
  { label: "Latch", to: "/latch" },
  { label: "How they work", href: "/#integration" },
  { label: "Announcements", to: "/announcements" },
  { label: "Changelog", to: "/changelog" },
  { label: "Downloads", to: "/downloads" },
  { label: "Search", to: "/search" },
]

const connectLinks = [
  { label: "Contact", to: "/contact", icon: Send },
  {
    label: "GitHub",
    href: "https://github.com/moss-apps",
    icon: null,
    externalIcon: true,
  },
  { label: "Email", href: "mailto:moss_apps@proton.me", icon: Mail },
  {
    label: "Ko-fi",
    href: "https://ko-fi.com/ultraelectronica",
    icon: Coffee,
    externalIcon: true,
  },
  {
    label: "Buy Me a Coffee",
    href: "https://buymeacoffee.com/heiminrei2q",
    icon: Heart,
    externalIcon: true,
  },
  {
    label: "Discord",
    href: "https://discord.gg/5hgcrdnKY6",
    icon: null,
    externalIcon: true,
  },
]

function LinkContent({ label }: { label: string }) {
  if (label === "GitHub") {
    return (
      <>
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
        </svg>
        {label}
      </>
    )
  }
  if (label === "Discord") {
    return (
      <>
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
        </svg>
        {label}
      </>
    )
  }
  return <>{label}</>
}

export function Footer() {
  return (
    <footer
      className="relative border-t border-white/10 px-4 py-12 sm:px-6 md:py-16"
      style={{ paddingBottom: "max(3rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 grid gap-8 md:grid-cols-12 lg:gap-12">
          <div className="space-y-4 md:col-span-6">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <img src="/assets/moss_logo.svg" alt="" className="h-7 w-7" />
              <span className="font-display text-lg font-medium text-ink">Moss</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
              Open-source Android apps for private files and lossless music. Built by
              Ultraelectronica, free to use and without ads.
            </p>
          </div>

          <nav aria-label="Footer" className="md:col-span-3">
            <div className="text-label mb-2">Ecosystem</div>
            <ul className="space-y-0.5">
              {ecosystemLinks.map((link) => (
                <li key={link.label}>
                  {link.to ? (
                    <Link to={link.to} className={linkClass}>
                      {link.label}
                    </Link>
                  ) : (
                    <a href={link.href} className={linkClass}>
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <div className="text-label mb-2">Connect</div>
            <ul className="space-y-0.5">
              {connectLinks.map((link) => {
                const Icon = link.icon
                return (
                  <li key={link.label}>
                    {link.to ? (
                      <Link to={link.to} className={linkClass}>
                        {Icon ? <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href ?? "#"}
                        {...((link.href ?? "").startsWith("http")
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className={linkClass}
                      >
                        <LinkContent label={link.label} />
                        {Icon ? <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                        {link.externalIcon ? (
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
                        ) : null}
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-ink-muted">
            © {new Date().getFullYear()} Moss Laboratories. Open source under
            AGPL-3.0-or-later.
          </p>
          <Link
            to="/community"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/10 px-4 text-xs font-medium text-ink-muted transition-colors hover:border-white/20 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            Community &amp; legal
          </Link>
        </div>
      </div>
    </footer>
  )
}
