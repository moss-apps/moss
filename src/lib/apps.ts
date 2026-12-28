import {
  AudioWaveform,
  EyeOff,
  FolderOpen,
  HardDrive,
  Headphones,
  Lock,
  Radio,
  Timer,
  type LucideIcon,
} from "lucide-react"

export interface AppFeature {
  icon: LucideIcon
  label: string
  desc: string
}

export interface AppInfo {
  slug: "flick" | "latch"
  repo: "Flick" | "Latch"
  name: string
  tagline: string
  label: string
  description: string
  shortDescription: string
  logo: string
  banner: string
  color: string
  playUrl: string
  releasesUrl: string
  siteUrl?: string
  requirements: string
  features: AppFeature[]
  bullets: string[]
  mockups: string[]
  screenNames: string[]
  callouts: { title: string; description: string }[]
}

export const APPS: Record<"flick" | "latch", AppInfo> = {
  latch: {
    slug: "latch",
    repo: "Latch",
    name: "Latch",
    tagline: "Private media vault",
    label: "Encrypted vault",
    description:
      "A private vault for photos, videos, documents, notes and passwords on Android. Hide and organize what matters, turn on AES-256 encryption when you need it, and unlock with biometrics. Local and WebDAV backups keep your data in your control.",
    shortDescription:
      "A private Android vault for photos, videos, documents, notes and passwords, with optional AES-256 encryption and your choice of local or WebDAV backups.",
    logo: "/assets/logos/latch_logo.svg",
    banner: "/assets/latch_banner.png",
    color: "#4F8CFF",
    playUrl:
      "https://play.google.com/store/apps/details?id=com.mossapps.locker",
    releasesUrl: "https://github.com/moss-apps/Latch/releases",
    requirements: "Android 8+",
    features: [
      {
        icon: Lock,
        label: "Optional AES-256",
        desc: "AES-256-GCM encryption with an Argon2id master key when enabled",
      },
      {
        icon: EyeOff,
        label: "Decoy vault",
        desc: "A separate vault for situations where you need to share access",
      },
      {
        icon: FolderOpen,
        label: "Organized library",
        desc: "Folders, albums, tags, favorites and built-in viewers",
      },
      {
        icon: Timer,
        label: "Backups you own",
        desc: "Local ZIP archives, desktop latchd or WebDAV sync",
      },
    ],
    bullets: ["Optional AES-256 encryption", "Decoy vault", "Local & WebDAV backups"],
    mockups: [
      "/assets/mockups/latch_one.png",
      "/assets/mockups/latch_two.png",
      "/assets/mockups/latch_three.png",
      "/assets/mockups/latch_four.png",
      "/assets/mockups/latch_five.png",
      "/assets/mockups/latch_six.png",
    ],
    screenNames: [
      "Lock Screen",
      "Security Settings",
      "Audio Player",
      "Gallery Vault",
      "Folder Backup",
      "More Settings",
    ],
    callouts: [
      { title: "Lock Screen", description: "PIN, password or biometric unlock with quick access to your vault." },
      { title: "Security Settings", description: "Encryption, decoy access and recovery options in one place." },
      { title: "Audio Player", description: "Play vault audio in Latch or hand it to Flick." },
      { title: "Gallery Vault", description: "Browse hidden photos and videos, or organize them into folders." },
      { title: "Folder Backup", description: "Back up with local archives, desktop latchd or WebDAV." },
      { title: "More Settings", description: "Screenshot protection, viewing preferences and vault controls." },
    ],
  },
  flick: {
    slug: "flick",
    repo: "Flick",
    name: "Flick",
    tagline: "Audiophile music player",
    label: "Music player",
    description:
      "A lossless music player for Android with a Rust audio engine. Play bit-perfect PCM and native DSD through your phone or a USB DAC, shape the sound with a 31-band parametric EQ, and keep your library on your own storage.",
    shortDescription:
      "A lossless Android music player with bit-perfect PCM and native DSD playback, USB DAC support, a 31-band parametric EQ and synced lyrics.",
    logo: "/assets/logos/flick_logo.svg",
    banner: "/assets/flick_banner.png",
    color: "#14B8A6",
    playUrl: "https://play.google.com/store/apps/details?id=com.mossapps.flick",
    releasesUrl: "https://github.com/moss-apps/Flick/releases",
    siteUrl: "https://www.flick-player.site/",
    requirements: "Android 8+",
    features: [
      {
        icon: AudioWaveform,
        label: "Bit-perfect playback",
        desc: "PCM and native DSD, with DoP and exclusive AAudio output",
      },
      {
        icon: HardDrive,
        label: "USB DAC support",
        desc: "USB Audio Class 2.0 with hi-res output up to your DAC's limits",
      },
      {
        icon: Headphones,
        label: "Sound shaping",
        desc: "31-band parametric EQ, compressor, limiter and convolution reverb",
      },
      {
        icon: Radio,
        label: "Lyrics and library",
        desc: "Synced lyrics, an LRC editor, and differential library sync",
      },
    ],
    bullets: ["Bit-perfect PCM & DSD", "USB DAC support", "Local library"],
    mockups: [
      "/assets/mockups/flick_one.png",
      "/assets/mockups/flick_two.png",
      "/assets/mockups/flick_three.png",
      "/assets/mockups/flick_four.png",
      "/assets/mockups/flick_five.png",
      "/assets/mockups/flick_six.png",
    ],
    screenNames: [
      "Equalizer",
      "Now Playing",
      "Library",
      "Full Screen Player",
      "UAC 2.0 Preferences",
      "Flick Replay",
    ],
    callouts: [
      { title: "Equalizer", description: "31-band parametric EQ, dynamics and convolution reverb." },
      { title: "Now Playing", description: "Gapless playback, crossfade and waveform seeking." },
      { title: "Library", description: "Differential sync for internal storage, SD cards and USB drives." },
      { title: "Full Screen Player", description: "Album art and controls with synced lyrics and visualizer." },
      { title: "UAC 2.0 Preferences", description: "Bit-perfect output to USB DACs, with DoP and native DSD." },
      { title: "Flick Replay", description: "Listening history, ratings and Last.fm scrobbling." },
    ],
  },
}

export const APP_LIST = [APPS.flick, APPS.latch]
