import { Suspense, lazy } from "react"
import { Routes, Route } from "react-router"
import { Layout } from "@/components/Layout"
import { APPS } from "@/lib/apps"

const Home = lazy(() => import("@/pages/Home").then((m) => ({ default: m.Home })))
const Changelog = lazy(() =>
  import("@/pages/Changelog").then((m) => ({ default: m.Changelog })),
)
const Downloads = lazy(() =>
  import("@/pages/Downloads").then((m) => ({ default: m.Downloads })),
)
const Announcements = lazy(() =>
  import("@/pages/Announcements").then((m) => ({ default: m.Announcements })),
)
const AnnouncementDetail = lazy(() =>
  import("@/pages/AnnouncementDetail").then((m) => ({
    default: m.AnnouncementDetail,
  })),
)
const Community = lazy(() =>
  import("@/pages/Community").then((m) => ({ default: m.Community })),
)
const Admin = lazy(() =>
  import("@/pages/Admin").then((m) => ({ default: m.Admin })),
)
const AppPage = lazy(() =>
  import("@/pages/AppPage").then((m) => ({ default: m.AppPage })),
)
const Contact = lazy(() =>
  import("@/pages/Contact").then((m) => ({ default: m.Contact })),
)
const Search = lazy(() =>
  import("@/pages/Search").then((m) => ({ default: m.Search })),
)
const NotFound = lazy(() =>
  import("@/pages/NotFound").then((m) => ({ default: m.NotFound })),
)

function PageFallback() {
  return (
    <div
      role="status"
      className="flex min-h-screen items-center justify-center text-sm text-[#8A8A90]"
    >
      Loading…
    </div>
  )
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/changelog" element={<Changelog />} />
          <Route path="/downloads" element={<Downloads />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/announcements/:id" element={<AnnouncementDetail />} />
          <Route path="/community" element={<Community />} />
          <Route path="/community/:slug" element={<Community />} />
          <Route path="/flick" element={<AppPage app={APPS.flick} />} />
          <Route path="/latch" element={<AppPage app={APPS.latch} />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/search" element={<Search />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
