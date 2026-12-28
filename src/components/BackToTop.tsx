import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowUp } from "lucide-react"
import { useMossStore } from "@/stores/useMossStore"

export function BackToTop() {
  const [visible, setVisible] = useState(false)
  const reducedMotion = useMossStore((s) => s.reducedMotion)

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        setVisible(window.scrollY > 600)
        ticking = false
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2 }}
          onClick={() =>
            window.scrollTo({
              top: 0,
              left: 0,
              behavior: reducedMotion ? "auto" : "smooth",
            })
          }
          aria-label="Back to top"
          title="Back to top"
          className="nav-glass fixed right-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border text-[#8A8A90] transition-colors hover:border-white/25 hover:text-[#F5F5F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:right-6"
          style={{ bottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
        >
          <ArrowUp className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
