import { Hero } from "@/components/Hero"
import { Ecosystem } from "@/components/Ecosystem"
import { DiagonalMockupShowcase } from "@/components/DiagonalMockupShowcase"
import { BrokenGridIntegration } from "@/components/BrokenGridIntegration"
import { Ethos } from "@/components/Ethos"
import { useGitHubRelease } from "@/hooks/useGitHubRelease"
import { APPS, type AppInfo } from "@/lib/apps"

function showcaseInfo(app: AppInfo, version: string | null) {
  return version
    ? `${app.name} ${version} / ${app.requirements} / Open source`
    : `${app.name} / ${app.requirements} / Open source`
}

export function Home() {
  const latchVersion = useGitHubRelease("Latch").version
  const flickVersion = useGitHubRelease("Flick").version
  const { latch, flick } = APPS

  return (
    <main>
      <Hero />
      <Ecosystem />
      <DiagonalMockupShowcase
        id="latch"
        appName={latch.name}
        logoSrc={latch.logo}
        headerLabel={`${latch.name} / ${latch.tagline}`}
        infoText={showcaseInfo(latch, latchVersion)}
        mockups={latch.mockups}
        screenNames={latch.screenNames}
        callouts={latch.callouts}
      />
      <DiagonalMockupShowcase
        id="flick"
        appName={flick.name}
        logoSrc={flick.logo}
        headerLabel={`${flick.name} / ${flick.tagline}`}
        infoText={showcaseInfo(flick, flickVersion)}
        mockups={flick.mockups}
        screenNames={flick.screenNames}
        callouts={flick.callouts}
      />
      <BrokenGridIntegration />
      <Ethos />
    </main>
  )
}
