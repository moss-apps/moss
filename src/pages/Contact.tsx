import { useState, type FormEvent } from "react"
import { Link } from "react-router"
import {
  ArrowLeft,
  Mail,
  Code2,
  MessageCircle,
  Coffee,
  Heart,
  ShieldAlert,
  Send,
} from "lucide-react"
import { PlasmaWave } from "@/components/PlasmaWave"

const EMAIL = "moss_apps@proton.me"

const CHANNELS = [
  {
    icon: Mail,
    label: "Email",
    value: EMAIL,
    href: `mailto:${EMAIL}`,
    description: "Questions, feedback and press.",
    external: false,
  },
  {
    icon: Code2,
    label: "GitHub",
    value: "github.com/moss-apps",
    href: "https://github.com/moss-apps",
    description: "Source code, releases and issue tracking.",
    external: true,
  },
  {
    icon: MessageCircle,
    label: "Discord",
    value: "Moss community server",
    href: "https://discord.gg/5hgcrdnKY6",
    description: "Community chat and development updates.",
    external: true,
  },
  {
    icon: Coffee,
    label: "Ko-fi",
    value: "ko-fi.com/ultraelectronica",
    href: "https://ko-fi.com/ultraelectronica",
    description: "Support ongoing development.",
    external: true,
  },
  {
    icon: Heart,
    label: "Buy Me a Coffee",
    value: "buymeacoffee.com/heiminrei2q",
    href: "https://buymeacoffee.com/heiminrei2q",
    description: "Support ongoing development.",
    external: true,
  },
  {
    icon: ShieldAlert,
    label: "Security",
    value: "Private disclosure",
    href: "mailto:moss_apps@proton.me?subject=Security%20report",
    description: "Report vulnerabilities privately, not in a public issue.",
    external: false,
  },
]

const inputClass =
  "min-h-11 w-full rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5 text-sm text-[#F5F5F5] transition-colors placeholder:text-ink-faint focus:border-white/25 focus:outline-2 focus:outline-offset-2 focus:outline-[var(--accent)]"

const backLink =
  "mb-6 inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-[#8A8A90] transition-colors hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"

export function Contact() {
  const [name, setName] = useState("")
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const mailSubject =
      subject.trim() || `Message from ${name.trim() || "the website"}`
    const body = [
      message.trim(),
      "",
      "—",
      name.trim() ? `From: ${name.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n")
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <main className="relative min-h-screen bg-[#0A0A0B] px-4 pb-20 pt-28 sm:px-6 sm:pt-32">
      <title>Contact — Moss Laboratories</title>
      <meta
        name="description"
        content="Get in touch with Moss Laboratories by email, GitHub, Discord, or private security disclosure."
      />
      <PlasmaWave />

      <div className="relative z-10 mx-auto max-w-5xl">
        <Link to="/" className={backLink}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Back to Moss
        </Link>

        <div className="mb-8 sm:mb-10">
          <h1 className="mb-3 font-display text-4xl font-medium tracking-tight text-[#F5F5F5] sm:text-5xl">
            Contact
          </h1>
          <p className="max-w-xl leading-relaxed text-[#8A8A90]">
            Questions, bug reports or feedback. Pick a channel below, or write a
            message and open it in your email app.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <section
            aria-labelledby="contact-form-title"
            className="rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:p-6"
          >
            <h2
              id="contact-form-title"
              className="mb-2 font-display text-2xl font-medium tracking-tight text-[#F5F5F5]"
            >
              Send a message
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-[#8A8A90]">
              This opens your default mail app with the message prefilled.
              Nothing is sent or stored from this page.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="text-label mb-2 block">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="text-label mb-2 block">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="What is this about?"
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-message" className="text-label mb-2 block">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={7}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message…"
                  className={`${inputClass} custom-scrollbar resize-y`}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[#0A0A0B] transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F5F5]"
                >
                  <Send className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  Open in mail app
                </button>
                <span className="break-all font-mono text-xs text-[#8A8A90]">
                  To: {EMAIL}
                </span>
              </div>
            </form>
          </section>

          <aside aria-label="Other channels" className="space-y-3">
            {CHANNELS.map((channel) => (
              <a
                key={channel.label}
                href={channel.href}
                target={channel.external ? "_blank" : undefined}
                rel={channel.external ? "noopener noreferrer" : undefined}
                className="block rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <div className="flex items-start gap-3">
                  <channel.icon
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-sm text-[#F5F5F5]">{channel.label}</p>
                    <p className="mt-0.5 truncate font-mono text-xs text-[#8A8A90]">
                      {channel.value}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#8A8A90]">
                      {channel.description}
                    </p>
                  </div>
                </div>
              </a>
            ))}
          </aside>
        </div>
      </div>
    </main>
  )
}
