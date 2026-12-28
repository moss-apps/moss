import { useMemo } from "react"
import { Link, useParams, useNavigate } from "react-router"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeRaw from "rehype-raw"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { DOCS, resolveInternal, type DocSlug } from "@/lib/docs"

const panel = "rounded-xl border border-white/10 bg-white/[0.02]"
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

export function Community() {
  const params = useParams<{ slug?: string }>()
  const navigate = useNavigate()

  const slug = (params.slug as DocSlug | undefined) ?? "readme"
  const active = useMemo(
    () => DOCS.find((d) => d.slug === slug) ?? DOCS[0],
    [slug],
  )
  const activeIndex = DOCS.findIndex((d) => d.slug === active.slug)

  return (
    <main className="relative min-h-screen px-4 pb-20 pt-28 sm:px-6 sm:pt-32">
      <title>Community — Moss Laboratories</title>
      <meta
        name="description"
        content="Moss Laboratories community documents: Readme, Contributing, Code of Conduct, Security, Privacy, Terms, and License."
      />
      <div className="mx-auto max-w-7xl">
        <Link
          to="/"
          className={`mb-6 inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-[#8A8A90] transition-colors hover:text-[#F5F5F5] ${focusRing}`}
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Back to Moss
        </Link>

        <div className="mb-8 sm:mb-10">
          <h1 className="mb-3 font-display text-4xl font-medium tracking-tight text-[#F5F5F5] sm:text-5xl">
            Community
          </h1>
          <p className="max-w-xl leading-relaxed text-[#8A8A90]">
            The documents behind Moss: source code, contribution guidelines,
            security, privacy and license terms.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:sticky lg:top-28 lg:block">
            <nav aria-label="Documents" className={`${panel} p-3`}>
              <div className="mb-2 flex items-center justify-between px-2 pt-1">
                <span className="text-label">Documents</span>
                <span className="font-mono text-xs text-[#8A8A90]">
                  {DOCS.length}
                </span>
              </div>
              <div className="space-y-0.5">
                {DOCS.map((doc) => {
                  const isActive = doc.slug === active.slug
                  return (
                    <button
                      key={doc.slug}
                      type="button"
                      onClick={() => navigate(`/community/${doc.slug}`)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex min-h-11 w-full items-center rounded-lg px-3 text-left font-mono text-sm transition-colors ${focusRing} ${
                        isActive
                          ? "bg-white/[0.06] text-[#F5F5F5]"
                          : "text-[#8A8A90] hover:bg-white/[0.04] hover:text-[#F5F5F5]"
                      }`}
                    >
                      {doc.label}
                    </button>
                  )
                })}
              </div>
            </nav>
          </aside>

          <div className="-mx-4 mb-2 sm:mb-4 lg:hidden">
            <nav
              aria-label="Documents"
              className="overflow-x-auto px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div className="flex gap-2">
                {DOCS.map((doc) => {
                  const isActive = doc.slug === active.slug
                  return (
                    <button
                      key={doc.slug}
                      type="button"
                      onClick={() => navigate(`/community/${doc.slug}`)}
                      aria-current={isActive ? "page" : undefined}
                      className={`inline-flex min-h-11 shrink-0 items-center rounded-lg border px-3 font-mono text-sm transition-colors ${focusRing} ${
                        isActive
                          ? "border-white/20 bg-white/[0.06] text-[#F5F5F5]"
                          : "border-white/10 text-[#8A8A90] hover:text-[#F5F5F5]"
                      }`}
                    >
                      {doc.label}
                    </button>
                  )
                })}
              </div>
            </nav>
          </div>

          <section aria-labelledby="doc-title" className={`${panel} min-w-0 p-5 sm:p-6 md:p-8`}>
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/10 pb-6">
              <h2
                id="doc-title"
                className="font-display text-2xl font-medium tracking-tight text-[#F5F5F5] sm:text-3xl"
              >
                {active.label}
              </h2>
              <span className="shrink-0 font-mono text-xs text-[#8A8A90] tabular-nums">
                {activeIndex + 1}/{DOCS.length}
              </span>
            </div>

            <div className="changelog-prose">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                  a: ({ href, children, ...rest }) => {
                    if (href) {
                      const internal = resolveInternal(href)
                      if (internal) {
                        return (
                          <Link to={`/community/${internal}`} {...rest}>
                            {children}
                          </Link>
                        )
                      }
                    }
                    return (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        {...rest}
                      >
                        {children}
                      </a>
                    )
                  },
                  img: ({ src, alt, ...rest }) => {
                    let s = String(src ?? "")
                    if (s.startsWith("public/")) s = "/" + s.slice("public/".length)
                    return <img src={s} alt={alt ?? ""} loading="lazy" {...rest} />
                  },
                }}
              >
                {active.raw}
              </ReactMarkdown>
            </div>

            <nav
              aria-label="Document pagination"
              className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4"
            >
              {activeIndex > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/community/${DOCS[activeIndex - 1].slug}`)
                  }
                  className={`inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-[#8A8A90] transition-colors hover:text-[#F5F5F5] ${focusRing}`}
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  {DOCS[activeIndex - 1].label}
                </button>
              ) : (
                <span />
              )}
              {activeIndex < DOCS.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/community/${DOCS[activeIndex + 1].slug}`)
                  }
                  className={`inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-[#8A8A90] transition-colors hover:text-[#F5F5F5] ${focusRing}`}
                >
                  {DOCS[activeIndex + 1].label}
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </button>
              ) : (
                <span />
              )}
            </nav>
          </section>
        </div>
      </div>
    </main>
  )
}
