"use client"

import React, { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import {
  BookOpen,
  Check,
  ChevronLeft,
  Compass,
  Crosshair,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Footprints,
  Mail,
  Maximize2,
  Minimize2,
  Move,
  Play,
  RotateCcw,
  ScrollText,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
} from "lucide-react"
import { useHanakageTheme } from "./theme-provider"
import { usePortfolioData } from "./portfolio-data-provider"
import { useGraphicsSettings } from "./graphics-provider"
import { playZenSound } from "@/lib/sound"
import type { ShrineId } from "./shrine-chamber-modal"

/**
 * Drop your custom MP4 videos into `public/videos/` using these paths
 * (or set NEXT_PUBLIC_HOME_VIDEO_HANAMI / NEXT_PUBLIC_HOME_VIDEO_YUREI in .env.local).
 */
export const HOME_VIDEO_SOURCES = {
  hanami: process.env.NEXT_PUBLIC_HOME_VIDEO_HANAMI || "/videos/hanami.mp4",
  yurei: process.env.NEXT_PUBLIC_HOME_VIDEO_YUREI || "/videos/yurei.mp4",
}

// Instant static JPEG poster frames (avoids 53-frame GOP seek lag in Yūrei MP4!)
export const HOME_VIDEO_POSTERS = {
  hanami: "/videos/poster-hanami.jpg",
  yurei: "/videos/poster-yurei.jpg",
}

// Resting poster timestamp so the static idle frame shows eyes open clearly
const POSTER_TIMES: Record<"hanami" | "yurei", number> = {
  hanami: 0.15,
  yurei: 2.2,
}

const OMAMORI_STORAGE_KEY = "hanakage_secret_omamori_v1"
const MATSURI_BELL_TARGET = 20
const ONI_BELL_TARGET = 20

interface SubtitleCue {
  start: number
  end: number
  text: string
}

// Synced to the spoken English dialogue in the 15s Gemini intro clips
const INTRO_SUBTITLES: Record<"hanami" | "yurei", SubtitleCue[]> = {
  hanami: [
    {
      start: 0,
      end: 4.5,
      text: "They say perfection doesn't exist, but I build interfaces anyway.",
    },
    {
      start: 4.5,
      end: 9.8,
      text: "Designer, developer, and occasional digital magician —",
    },
    {
      start: 9.8,
      end: 15.2,
      text: "turning coffee and clean code into experiences you didn't even know you were waiting for.",
    },
  ],
  yurei: [
    {
      start: 0,
      end: 6.4,
      text: "Forging sharp, performant interfaces from the quiet depths of code.",
    },
    {
      start: 6.4,
      end: 11.2,
      text: "Obsessed with high-performance architectures,",
    },
    {
      start: 11.2,
      end: 15.2,
      text: "microscopic UI details...",
    },
  ],
}

function GithubMiniIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  )
}

function createPlaceholderScreenCanvas(isDark: boolean): {
  canvas: HTMLCanvasElement
  draw: (time: number) => void
} {
  const canvas = document.createElement("canvas")
  canvas.width = 640
  canvas.height = 360
  const ctx = canvas.getContext("2d")!

  const draw = (t: number) => {
    const w = canvas.width
    const h = canvas.height

    const grad = ctx.createLinearGradient(0, 0, w, h)
    if (isDark) {
      grad.addColorStop(0, "#12070a")
      grad.addColorStop(0.5, "#1f0a10")
      grad.addColorStop(1, "#0b0509")
    } else {
      grad.addColorStop(0, "#fdf6e9")
      grad.addColorStop(0.5, "#f5e3c6")
      grad.addColorStop(1, "#f2d6d0")
    }
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)

    // Animated moon / sun disc
    const cx = w * 0.5
    const cy = h * 0.44 + Math.sin(t * 0.8) * 6
    const discR = 64 + Math.sin(t * 1.4) * 3
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, discR * 2.1)
    if (isDark) {
      glow.addColorStop(0, "rgba(239,68,68,0.65)")
      glow.addColorStop(0.5, "rgba(127,29,29,0.28)")
      glow.addColorStop(1, "rgba(127,29,29,0)")
    } else {
      glow.addColorStop(0, "rgba(244,178,76,0.7)")
      glow.addColorStop(0.5, "rgba(232,137,159,0.28)")
      glow.addColorStop(1, "rgba(232,137,159,0)")
    }
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(cx, cy, discR * 2.1, 0, Math.PI * 2)
    ctx.fill()

    // Inner ring
    ctx.strokeStyle = isDark ? "rgba(248,113,113,0.45)" : "rgba(178,58,46,0.42)"
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(cx, cy, discR + 14, t * 0.35, t * 0.35 + Math.PI * 1.55)
    ctx.stroke()

    // Drifting horizontal ink waves
    ctx.strokeStyle = isDark ? "rgba(239,68,68,0.16)" : "rgba(178,58,46,0.15)"
    ctx.lineWidth = 2
    for (let i = 0; i < 4; i++) {
      ctx.beginPath()
      const baseY = h * 0.7 + i * 18
      for (let x = 0; x <= w; x += 24) {
        const y = baseY + Math.sin(x * 0.015 + t * 1.3 + i) * 7
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }

    // Center kanji emblem & subtle hint
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "bold 46px serif"
    ctx.fillStyle = isDark ? "rgba(255,235,235,0.9)" : "rgba(142,43,32,0.88)"
    ctx.fillText(isDark ? "鬼門" : "花影", cx, cy)

    ctx.font = "600 13px monospace"
    ctx.fillStyle = isDark ? "rgba(248,113,113,0.75)" : "rgba(110,60,40,0.72)"
    ctx.fillText(
      isDark ? "SANCTUARY VIDEO SCREEN READY" : "SPRING SANCTUARY VIDEO SCREEN",
      cx,
      h - 46
    )
    ctx.font = "11px monospace"
    ctx.fillStyle = isDark ? "rgba(255,255,255,0.45)" : "rgba(60,40,30,0.5)"
    ctx.fillText("public/videos/" + (isDark ? "yurei" : "hanami") + ".mp4", cx, h - 26)
  }

  draw(0)
  return { canvas, draw }
}

interface SanctuaryHome3DProps {
  onWarp: (id: ShrineId) => void
  onReady?: () => void
  hudPinned?: boolean
  onToggleHud?: () => void
  isFullscreen?: boolean
  onToggleFullscreen?: () => void
  topChromeVisible?: boolean
}

export function SanctuaryHome3D({
  onWarp,
  onReady,
  hudPinned = false,
  onToggleHud,
  isFullscreen = false,
  onToggleFullscreen,
  topChromeVisible = false,
}: SanctuaryHome3DProps) {
  const { theme } = useHanakageTheme()
  const { profile, projects, skills, experiences, loading } = usePortfolioData()
  const { config } = useGraphicsSettings()
  const isDark = theme === "yurei"

  const mountRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const resetCamRef = useRef<(() => void) | null>(null)
  const focusScreenRef = useRef<((active: boolean) => void) | null>(null)
  const videoFrameDirtyRef = useRef(true)
  const posterSeekedRef = useRef(false)
  const videoReadyRef = useRef(false)
  const posterSettledRef = useRef(false)
  const isIntroPlayingRef = useRef(false)

  const [codexOpen, setCodexOpen] = useState(false)
  const [questOpen, setQuestOpen] = useState(true)
  const [restartConfirmOpen, setRestartConfirmOpen] = useState(false)
  const [introBannerVisible, setIntroBannerVisible] = useState(true)
  const [showIdleHint, setShowIdleHint] = useState(true)
  const [controlsHovered, setControlsHovered] = useState(false)
  const [videoMuted, setVideoMuted] = useState(true)
  const [isIntroPlaying, setIsIntroPlaying] = useState(false)
  const [introPlayedOnce, setIntroPlayedOnce] = useState(false)
  const [videoTime, setVideoTime] = useState(0)
  const [hasRealVideo, setHasRealVideo] = useState(false)
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null)
  const [webglError, setWebglError] = useState(false)
  const [bellRings, setBellRings] = useState(0)
  const [screenRevealed, setScreenRevealed] = useState(false)
  const [screenUnlockedOnce, setScreenUnlockedOnce] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [matsuriActive, setMatsuriActive] = useState(false)
  const [matsuriCineActive, setMatsuriCineActive] = useState(false)
  const [matsuriCineCaption, setMatsuriCineCaption] = useState<string | null>(null)
  const [matsuriFlash, setMatsuriFlash] = useState(false)
  const [oniActive, setOniActive] = useState(false)
  const [oniScarePhase, setOniScarePhase] = useState<"idle" | "blackout" | "impact" | "fade">("idle")
  const [oniWarnFlash, setOniWarnFlash] = useState(false)
  const [omamoriUnlocked, setOmamoriUnlocked] = useState(false)
  const [omamoriUnlockedAt, setOmamoriUnlockedAt] = useState<string | null>(null)
  const [omamoriModalOpen, setOmamoriModalOpen] = useState(false)
  const [omamoriJustUnlocked, setOmamoriJustUnlocked] = useState(false)
  const [litLanternCount, setLitLanternCount] = useState(0)
  const [orbAwakened, setOrbAwakened] = useState(false)
  const [cameraMode, setCameraMode] = useState<"sanctuary" | "orb" | "walk">("sanctuary")
  const [nearBasin, setNearBasin] = useState(false)
  const [waterLeft, setWaterLeft] = useState(3)
  const [basinDraining, setBasinDraining] = useState(false)
  const [orbHint, setOrbHint] = useState<string | null>(null)
  const playIntroRef = useRef<() => void>(() => {})
  const startIntroRef = useRef<() => void>(() => {})
  const stopIntroRef = useRef<() => void>(() => {})
  const scoopWaterRef = useRef<(() => void)>(() => {})
  const triggerMatsuriRef = useRef<(openCard?: boolean) => void>(() => {})
  const startMatsuriCineRef = useRef<() => void>(() => {})
  const skipMatsuriCineRef = useRef<() => void>(() => {})
  const triggerOniAwakenRef = useRef<() => void>(() => {})
  const calmOniRef = useRef<(reason?: string) => void>(() => {})
  const resetRitualRef = useRef<(fullReset?: boolean) => void>(() => {})
  const onWarpRef = useRef(onWarp)
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady
  const cameraModeRef = useRef<"sanctuary" | "orb" | "walk">("sanctuary")
  const orbAwakenedRef = useRef(false)
  const screenRevealedRef = useRef(false)
  const screenUnlockedOnceRef = useRef(false)
  const matsuriActiveRef = useRef(false)
  const matsuriCineActiveRef = useRef(false)
  const oniActiveRef = useRef(false)
  const bellRingsRef = useRef(0)
  const cutsceneActiveRef = useRef(false)
  const setCameraModeRef = useRef<(m: "sanctuary" | "orb" | "walk") => void>(() => {})
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const omamoriTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const matsuriFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const oniJumpscareTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const oniPhase2TimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const oniPhase3TimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const oniWarnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Persist last stepped position & look direction across camera switches and theme/graphics rebuilds
  const walkStateRef = useRef({
    x: 0.25,
    z: 7.95,
    yaw: -1.82,
    pitch: -0.14,
    hasMoved: false,
  })
  cameraModeRef.current = cameraMode
  cutsceneActiveRef.current = isIntroPlaying
  onWarpRef.current = onWarp

  const activeVideoSrc = customVideoUrl || (isDark ? HOME_VIDEO_SOURCES.yurei : HOME_VIDEO_SOURCES.hanami)
  const activePosterSrc = customVideoUrl ? null : HOME_VIDEO_POSTERS[isDark ? "yurei" : "hanami"]
  const posterTime = customVideoUrl ? 0.1 : POSTER_TIMES[isDark ? "yurei" : "hanami"]
  const canShowIntroControls = Boolean(activePosterSrc) || hasRealVideo
  isIntroPlayingRef.current = isIntroPlaying

  // Cleanup local preview blob URL
  useEffect(() => {
    return () => {
      if (customVideoUrl) URL.revokeObjectURL(customVideoUrl)
    }
  }, [customVideoUrl])

  // Fade out opening title card & idle bottom hint so the 3D sanctuary breathes cleanly
  useEffect(() => {
    setIntroBannerVisible(true)
    setShowIdleHint(true)
    const bannerTimer = setTimeout(() => setIntroBannerVisible(false), 3200)
    const hintTimer = setTimeout(() => setShowIdleHint(false), 4800)
    return () => {
      clearTimeout(bannerTimer)
      clearTimeout(hintTimer)
    }
  }, [isDark])

  // Hydrate persisted Secret Omamori collectible from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(OMAMORI_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as { unlocked?: boolean; unlockedAt?: string }
      if (parsed?.unlocked) {
        setOmamoriUnlocked(true)
        setOmamoriUnlockedAt(parsed.unlockedAt || null)
      }
    } catch {
      // Ignore storage errors (private browsing, quota, etc.)
    }
  }, [])

  // Activate Hanami Sakura Matsuri (sky lanterns + Golden Sakura Orb + persistent Secret Omamori)
  const activateMatsuri = (openCard = true) => {
    if (isDark) return
    matsuriActiveRef.current = true
    setMatsuriActive(true)
    const isFreshUnlock = !omamoriUnlocked
    setOmamoriJustUnlocked(isFreshUnlock)
    if (isFreshUnlock) {
      const stamp = new Date().toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
      setOmamoriUnlocked(true)
      setOmamoriUnlockedAt(stamp)
      try {
        window.localStorage.setItem(
          OMAMORI_STORAGE_KEY,
          JSON.stringify({ unlocked: true, unlockedAt: stamp })
        )
      } catch {
        // Ignore storage errors
      }
    }
    playZenSound("matsuri", false)
    if (omamoriTimerRef.current) {
      clearTimeout(omamoriTimerRef.current)
      omamoriTimerRef.current = null
    }
    if (openCard) {
      omamoriTimerRef.current = setTimeout(() => {
        setOmamoriModalOpen(true)
        omamoriTimerRef.current = null
      }, 950)
    }
  }
  triggerMatsuriRef.current = activateMatsuri

  // Reset to the instant static JPEG poster when switching themes or video source
  useEffect(() => {
    setHasRealVideo(Boolean(activePosterSrc))
    setIsIntroPlaying(false)
    setIntroPlayedOnce(false)
    setVideoTime(0)
    setVideoMuted(true)
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current)
      revealTimerRef.current = null
    }
    if (omamoriTimerRef.current) {
      clearTimeout(omamoriTimerRef.current)
      omamoriTimerRef.current = null
    }
    if (matsuriFlashTimerRef.current) {
      clearTimeout(matsuriFlashTimerRef.current)
      matsuriFlashTimerRef.current = null
    }
    if (oniJumpscareTimerRef.current) {
      clearTimeout(oniJumpscareTimerRef.current)
      oniJumpscareTimerRef.current = null
    }
    if (oniPhase2TimerRef.current) {
      clearTimeout(oniPhase2TimerRef.current)
      oniPhase2TimerRef.current = null
    }
    if (oniPhase3TimerRef.current) {
      clearTimeout(oniPhase3TimerRef.current)
      oniPhase3TimerRef.current = null
    }
    if (oniWarnTimerRef.current) {
      clearTimeout(oniWarnTimerRef.current)
      oniWarnTimerRef.current = null
    }
    setBellRings(0)
    bellRingsRef.current = 0
    setScreenRevealed(false)
    screenRevealedRef.current = false
    setScreenUnlockedOnce(false)
    screenUnlockedOnceRef.current = false
    setShortcutsOpen(false)
    setMatsuriActive(false)
    matsuriActiveRef.current = false
    setMatsuriCineActive(false)
    matsuriCineActiveRef.current = false
    setMatsuriCineCaption(null)
    setMatsuriFlash(false)
    setOniActive(false)
    oniActiveRef.current = false
    setOniScarePhase("idle")
    setOniWarnFlash(false)
    setOmamoriModalOpen(false)
    setOmamoriJustUnlocked(false)
    setLitLanternCount(0)
    setOrbAwakened(false)
    orbAwakenedRef.current = false
    setWaterLeft(3)
    setNearBasin(false)
    setBasinDraining(false)
    videoFrameDirtyRef.current = true
    posterSeekedRef.current = false
    videoReadyRef.current = false
    posterSettledRef.current = false
    focusScreenRef.current?.(false)
    const vid = videoRef.current
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null
    if (vid) {
      vid.pause()
      vid.loop = false
      vid.muted = true
      const matchesSrc = customVideoUrl
        ? vid.currentSrc === customVideoUrl
        : vid.currentSrc.endsWith(activeVideoSrc)
      if (matchesSrc && vid.readyState >= 2) {
        videoReadyRef.current = true
        setHasRealVideo(true)
        if (!activePosterSrc) seekToPoster(vid)
      }
      if (!activePosterSrc) {
        fallbackTimer = setTimeout(() => {
          if (vid.readyState >= 2) {
            videoReadyRef.current = true
            posterSettledRef.current = true
            videoFrameDirtyRef.current = true
            setHasRealVideo(true)
          }
        }, 950)
      }
    }
    return () => {
      if (fallbackTimer) clearTimeout(fallbackTimer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeVideoSrc, activePosterSrc])

  const seekToPoster = (vid: HTMLVideoElement) => {
    const safeTime = Number.isFinite(vid.duration) && vid.duration > 0
      ? Math.min(posterTime, Math.max(0, vid.duration - 0.1))
      : posterTime
    vid.pause()
    vid.loop = false
    vid.muted = true
    posterSeekedRef.current = true
    if (Math.abs(vid.currentTime - safeTime) > 0.08) {
      try {
        vid.currentTime = safeTime
      } catch {
        posterSettledRef.current = true
      }
    } else {
      posterSettledRef.current = true
    }
    videoFrameDirtyRef.current = true
  }

  const startIntroPlayback = () => {
    const vid = videoRef.current
    if (!vid) return
    vid.loop = false
    vid.muted = false
    // Avoid a redundant cold decoder seek when already resting at frame 0
    if (vid.currentTime > 0.12) {
      try {
        vid.currentTime = 0
      } catch {
        // Ignore seek error while loading metadata
      }
    }
    setVideoMuted(false)
    setVideoTime(0)
    setIsIntroPlaying(true)
    setIntroPlayedOnce(true)
    posterSettledRef.current = true
    videoFrameDirtyRef.current = true
    focusScreenRef.current?.(true)
    const tryPlay = () => {
      vid.play().catch(() => {
        // Fallback muted if browser policy blocks unmuted playback
        vid.muted = true
        setVideoMuted(true)
        vid.play().catch(() => {})
      })
    }
    if (vid.readyState >= 2) {
      tryPlay()
    } else {
      vid.addEventListener("canplay", tryPlay, { once: true })
    }
  }

  const stopIntroPlayback = () => {
    const vid = videoRef.current
    if (vid) {
      vid.pause()
      vid.loop = false
      vid.muted = true
      if (!activePosterSrc) seekToPoster(vid)
    }
    setVideoMuted(true)
    setIsIntroPlaying(false)
    setVideoTime(0)
    focusScreenRef.current?.(false)
  }

  const handlePlayIntro = () => {
    if (isIntroPlaying) {
      stopIntroPlayback()
      return
    }
    if (!screenRevealedRef.current) {
      screenRevealedRef.current = true
      setScreenRevealed(true)
    }
    startIntroPlayback()
  }
  playIntroRef.current = handlePlayIntro
  startIntroRef.current = startIntroPlayback
  stopIntroRef.current = stopIntroPlayback

  const activeSubtitle =
    isIntroPlaying && !customVideoUrl
      ? INTRO_SUBTITLES[isDark ? "yurei" : "hanami"].find(
          (cue) => videoTime >= cue.start && videoTime < cue.end
        )?.text ?? null
      : null

  // Main Three.js Real-Time WebGL Scene
  useEffect(() => {
    if (!config.useWebGL) {
      onReadyRef.current?.()
      return
    }
    const container = mountRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: config.antialias,
        alpha: false,
        powerPreference: "high-performance",
      })
    } catch {
      setWebglError(true)
      return
    }

    setWebglError(false)
    let width = container.clientWidth || window.innerWidth
    let height = container.clientHeight || window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, config.dpr))
    renderer.setSize(width, height)
    renderer.shadowMap.enabled = config.shadows
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = isDark ? 1.4 : 1.08
    container.innerHTML = ""
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const bgHex = isDark ? 0x16101d : 0xf4e8d6
    scene.background = new THREE.Color(bgHex)
    if (config.enableFog) {
      scene.fog = new THREE.FogExp2(bgHex, isDark ? 0.026 : 0.032)
    }

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120)

    // Camera spherical orbit state (centered straight-on for symmetrical Torii framing)
    const defaultTarget = new THREE.Vector3(0, 1.85, 0)
    const cutsceneTarget = new THREE.Vector3(0, 2.05, -2.1)
    const camTarget = defaultTarget.clone()
    const camTargetGoal = defaultTarget.clone()
    const spherical = { theta: 0, phi: 1.32, radius: 9.2 }
    const sphericalTarget = { theta: 0, phi: 1.32, radius: 9.2 }

    // First-person Walk mode state — restores last stepped footprint from walkStateRef
    const savedWalk = walkStateRef.current
    const walkPos = new THREE.Vector3(savedWalk.x, -0.45, savedWalk.z)
    const walkTargetPos = walkPos.clone()
    let walkAutoWalking = false
    let walkYaw = savedWalk.yaw
    let walkYawTarget = savedWalk.yaw
    let walkPitch = savedWalk.pitch
    let walkPitchTarget = savedWalk.pitch
    let walkEyeY = 1.1
    let walkBobPhase = 0
    let lastFootstepAt = 0

    // Shrine domain bounds so the Guide Orb stays strictly dedicated to the main shrine & 6 lanterns
    const ORB_MIN_X = -6.6
    const ORB_MAX_X = 6.6
    const ORB_MIN_Z = -6.9
    const ORB_MAX_Z = 7.2

    const getGroundHeight = (x: number, z: number) => {
      const r = Math.hypot(x, z)
      if (r <= 5.55) return 0.0
      if (Math.abs(x) < 1.55 && z > 5.3 && z < 6.9) {
        const t = (z - 5.3) / (6.9 - 5.3)
        return -0.45 * Math.min(1, Math.max(0, t))
      }
      return -0.45
    }
    walkEyeY = getGroundHeight(walkPos.x, walkPos.z) + 1.55

    const persistWalkState = () => {
      walkStateRef.current.x = walkPos.x
      walkStateRef.current.z = walkPos.z
      walkStateRef.current.yaw = walkYawTarget
      walkStateRef.current.pitch = walkPitchTarget
    }

    const applyCameraMode = (next: "sanctuary" | "orb" | "walk", silent = false) => {
      // Always snapshot the player's current footprint when switching out of Walk mode
      if (cameraModeRef.current === "walk" && next !== "walk") {
        persistWalkState()
      }
      cameraModeRef.current = next
      setCameraMode(next)
      walkAutoWalking = false
      walkTargetPos.copy(walkPos)
      if (next === "sanctuary") {
        camTargetGoal.copy(defaultTarget)
        sphericalTarget.theta = 0
        sphericalTarget.phi = 1.32
        sphericalTarget.radius = 9.2
        if (!silent) setOrbHint("Sanctuary Cam · Free orbit · Orb guards the 6 lanterns")
      } else if (next === "orb") {
        sphericalTarget.phi = 1.24
        sphericalTarget.radius = 5.8
        if (!silent) setOrbHint("Follow Orb Cam · WASD guides the light around the shrine")
      } else {
        // Resume cleanly from the last stepped spot & look direction
        walkPos.set(walkStateRef.current.x, getGroundHeight(walkStateRef.current.x, walkStateRef.current.z), walkStateRef.current.z)
        walkTargetPos.copy(walkPos)
        walkYaw = walkStateRef.current.yaw
        walkYawTarget = walkStateRef.current.yaw
        walkPitch = walkStateRef.current.pitch
        walkPitchTarget = walkStateRef.current.pitch
        walkEyeY = getGroundHeight(walkPos.x, walkPos.z) + 1.55
        if (!silent) {
          setOrbHint(
            walkStateRef.current.hasMoved
              ? "Walk Mode resumed from last spot · WASD / click path · Drag to look"
              : "Walk Mode (First-Person) · WASD / click path · Drag to look · Follow path to 影 basin"
          )
        }
      }
      if (!silent) {
        playZenSound("wood", isDark)
        setTimeout(() => setOrbHint(null), 2600)
      }
    }
    setCameraModeRef.current = applyCameraMode

    resetCamRef.current = () => applyCameraMode("sanctuary")

    focusScreenRef.current = (active: boolean) => {
      if (active) {
        camTargetGoal.copy(cutsceneTarget)
        sphericalTarget.theta = 0
        sphericalTarget.phi = 1.54
        sphericalTarget.radius = 3.95
      } else if (cameraModeRef.current === "orb") {
        sphericalTarget.phi = 1.24
        sphericalTarget.radius = 5.8
      } else if (cameraModeRef.current === "sanctuary") {
        camTargetGoal.copy(defaultTarget)
        sphericalTarget.theta = 0
        sphericalTarget.phi = 1.32
        sphericalTarget.radius = 9.2
      }
    }

    // ── Lighting ──
    const hemi = new THREE.HemisphereLight(
      isDark ? 0x9b82b5 : 0xfff8eb,
      isDark ? 0x362230 : 0xcba682,
      isDark ? 1.65 : 1.25
    )
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight(
      isDark ? 0xdcd0ff : 0xffe4b5,
      isDark ? 2.15 : 2.1
    )
    keyLight.position.set(5.5, 9.5, isDark ? 8.0 : 6.5)
    if (config.shadows) {
      keyLight.castShadow = true
      keyLight.shadow.mapSize.width = 1024
      keyLight.shadow.mapSize.height = 1024
      keyLight.shadow.camera.near = 1
      keyLight.shadow.camera.far = 25
      const d = 7
      keyLight.shadow.camera.left = -d
      keyLight.shadow.camera.right = d
      keyLight.shadow.camera.top = d
      keyLight.shadow.camera.bottom = -d
    }
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(
      isDark ? 0xff4d60 : 0xf4a8b8,
      isDark ? 1.85 : 0.75
    )
    rimLight.position.set(-5, 4, -6)
    scene.add(rimLight)

    // Track all procedural geometries, materials & textures for clean disposal on theme/unmount
    const disposables: Array<{ dispose: () => void }> = []
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g)
      return g
    }
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposables.push(m)
      return m
    }

    // ── Procedural Architectural Textures (Nomor 3: Karesansui sand, Urushi wood, speckled granite) ──
    // 1) Concentric raked Karesansui gravel texture for pedestal top & Chōzubachi clearing
    const ksCanvas = document.createElement("canvas")
    ksCanvas.width = 512
    ksCanvas.height = 512
    const ksCtx = ksCanvas.getContext("2d")!
    ksCtx.fillStyle = isDark ? "#312435" : "#e7d7be"
    ksCtx.fillRect(0, 0, 512, 512)
    // Soft concentric raked zen sand grooves centered at (256, 256)
    for (let r = 10; r < 252; r += 8) {
      ksCtx.strokeStyle = isDark ? "rgba(22, 14, 28, 0.36)" : "rgba(182, 152, 118, 0.3)"
      ksCtx.lineWidth = 3.2
      ksCtx.beginPath()
      ksCtx.arc(256, 256, r, 0, Math.PI * 2)
      ksCtx.stroke()
      ksCtx.strokeStyle = isDark ? "rgba(92, 68, 102, 0.16)" : "rgba(255, 248, 232, 0.36)"
      ksCtx.lineWidth = 1.6
      ksCtx.beginPath()
      ksCtx.arc(256, 256, r + 3.2, 0, Math.PI * 2)
      ksCtx.stroke()
    }
    // Fine mineral sand speckles for tactile realism
    for (let i = 0; i < 420; i++) {
      const sx = (i * 137 + 19) % 512
      const sy = (i * 223 + 41) % 512
      ksCtx.fillStyle = isDark
        ? i % 3 === 0 ? "rgba(140, 110, 150, 0.14)" : "rgba(16, 10, 22, 0.22)"
        : i % 3 === 0 ? "rgba(255, 250, 238, 0.28)" : "rgba(150, 124, 92, 0.18)"
      ksCtx.fillRect(sx, sy, 2, 2)
    }
    const karesansuiTex = new THREE.CanvasTexture(ksCanvas)
    karesansuiTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(karesansuiTex)

    // 2) Fine brushed Urushi lacquered wood-grain texture for all Torii gates
    const urCanvas = document.createElement("canvas")
    urCanvas.width = 256
    urCanvas.height = 256
    const urCtx = urCanvas.getContext("2d")!
    urCtx.fillStyle = isDark ? "#7d2436" : "#c03227"
    urCtx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 58; i++) {
      const ux = (i * 41 + 9) % 256
      const uw = 2 + (i % 5) * 1.4
      urCtx.fillStyle = isDark
        ? i % 2 === 0 ? "rgba(44, 8, 16, 0.22)" : "rgba(168, 56, 78, 0.14)"
        : i % 2 === 0 ? "rgba(110, 20, 16, 0.16)" : "rgba(232, 96, 74, 0.14)"
      urCtx.fillRect(ux, 0, uw, 256)
    }
    // Delicate horizontal lacquer sheen streaks
    for (let y = 0; y < 256; y += 28) {
      urCtx.fillStyle = isDark ? "rgba(255, 190, 190, 0.04)" : "rgba(255, 232, 208, 0.06)"
      urCtx.fillRect(0, y, 256, 4)
    }
    const urushiTex = new THREE.CanvasTexture(urCanvas)
    urushiTex.wrapS = THREE.RepeatWrapping
    urushiTex.wrapT = THREE.RepeatWrapping
    urushiTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(urushiTex)

    // 3) Shared neutral speckled granite texture (tinted by each material's `color`)
    const grStoneCanvas = document.createElement("canvas")
    grStoneCanvas.width = 256
    grStoneCanvas.height = 256
    const gsCtx = grStoneCanvas.getContext("2d")!
    gsCtx.fillStyle = "#e6e3df"
    gsCtx.fillRect(0, 0, 256, 256)
    // Soft weathered horizontal strata bands
    for (let i = 0; i < 16; i++) {
      const sy = (i * 37) % 256
      gsCtx.fillStyle = i % 2 === 0 ? "rgba(80, 76, 72, 0.07)" : "rgba(255, 255, 255, 0.08)"
      gsCtx.fillRect(0, sy, 256, 8 + (i % 4) * 3)
    }
    // Crisp granite mineral speckles
    for (let i = 0; i < 520; i++) {
      const gx = (i * 97 + 13) % 256
      const gy = (i * 151 + 29) % 256
      const gs = 1.5 + (i % 3) * 1.1
      gsCtx.fillStyle = i % 4 === 0 ? "rgba(255, 255, 255, 0.28)" : "rgba(58, 54, 50, 0.16)"
      gsCtx.fillRect(gx, gy, gs, gs)
    }
    const graniteTex = new THREE.CanvasTexture(grStoneCanvas)
    graniteTex.wrapS = THREE.RepeatWrapping
    graniteTex.wrapT = THREE.RepeatWrapping
    graniteTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(graniteTex)

    // ── Courtyard Stone Pedestal Floor ──
    const floorMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: karesansuiTex,
        roughness: isDark ? 0.78 : 0.9,
        metalness: isDark ? 0.12 : 0.02,
      })
    )
    const pedestalSideMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: graniteTex,
        color: isDark ? 0x45384d : 0xbcae9a,
        roughness: 0.9,
        metalness: 0.04,
      })
    )
    const pedestal = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(5.6, 6.1, 0.45, 48)),
      [pedestalSideMat, floorMat, pedestalSideMat]
    )
    pedestal.position.y = -0.225
    pedestal.receiveShadow = true
    scene.add(pedestal)

    // Concentric ritual / Karesansui rings on the floor
    const ringMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0xef4444 : 0xb23a2e,
      emissive: isDark ? 0x991b1b : 0x8e2b20,
      emissiveIntensity: isDark ? 0.72 : 0.12,
      roughness: 0.4,
      metalness: 0.5,
      transparent: true,
      opacity: isDark ? 0.72 : 0.35,
    })
    ;[1.9, 3.15, 4.4].forEach((r) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.035, r + 0.035, 64), ringMat)
      ring.rotation.x = -Math.PI / 2
      ring.position.y = 0.012
      scene.add(ring)
    })

    // Procedural stylized mossy garden ground texture (harmonizes with bamboo/sakura & dark pines)
    const groundCanvas = document.createElement("canvas")
    groundCanvas.width = 256
    groundCanvas.height = 256
    const gCtx = groundCanvas.getContext("2d")!
    gCtx.fillStyle = isDark ? "#1f232c" : "#9ab079"
    gCtx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 42; i++) {
      const gx = (i * 73 + 19) % 256
      const gy = (i * 107 + 41) % 256
      const gr = 18 + (i % 5) * 9
      const grad = gCtx.createRadialGradient(gx, gy, 2, gx, gy, gr)
      if (isDark) {
        grad.addColorStop(0, i % 2 === 0 ? "rgba(44, 38, 56, 0.34)" : "rgba(22, 28, 34, 0.32)")
        grad.addColorStop(1, "rgba(31, 35, 44, 0)")
      } else {
        grad.addColorStop(0, i % 3 === 0 ? "rgba(182, 198, 134, 0.36)" : "rgba(116, 144, 88, 0.32)")
        grad.addColorStop(1, "rgba(154, 176, 121, 0)")
      }
      gCtx.fillStyle = grad
      gCtx.beginPath()
      gCtx.arc(gx, gy, gr, 0, Math.PI * 2)
      gCtx.fill()
    }
    // Tiny subtle fallen petals (Hanami) or ash specks (Yūrei)
    for (let i = 0; i < 36; i++) {
      const px = (i * 59 + 13) % 256
      const py = (i * 89 + 7) % 256
      gCtx.fillStyle = isDark
        ? i % 4 === 0 ? "rgba(156, 62, 78, 0.24)" : "rgba(92, 82, 108, 0.22)"
        : i % 3 === 0 ? "rgba(248, 192, 206, 0.55)" : "rgba(128, 152, 92, 0.35)"
      gCtx.beginPath()
      gCtx.ellipse(px, py, isDark ? 1.5 : 2.6, isDark ? 1.2 : 1.5, i * 0.7, 0, Math.PI * 2)
      gCtx.fill()
    }
    const groundTex = new THREE.CanvasTexture(groundCanvas)
    groundTex.wrapS = THREE.RepeatWrapping
    groundTex.wrapT = THREE.RepeatWrapping
    groundTex.repeat.set(9, 9)
    groundTex.colorSpace = THREE.SRGBColorSpace

    // Subtle outer ground plane matching the surrounding garden trees & fog
    const outerFloorGeo = new THREE.PlaneGeometry(64, 64)
    const outerFloorMat = new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.94,
      metalness: 0.02,
    })
    const outerFloor = new THREE.Mesh(outerFloorGeo, outerFloorMat)
    outerFloor.rotation.x = -Math.PI / 2
    outerFloor.position.y = -0.45
    outerFloor.receiveShadow = true
    scene.add(outerFloor)

    // ── Monumental 3D Torii Shrine Gate ──
    const toriiGroup = new THREE.Group()
    toriiGroup.position.set(0, 0, -1.6)
    scene.add(toriiGroup)

    const lacquerMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: urushiTex,
        roughness: 0.36,
        metalness: 0.18,
      })
    )
    const trimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: isDark ? 0xcab6de : 0xd4a648,
        roughness: 0.3,
        metalness: 0.72,
      })
    )
    const stoneMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: graniteTex,
        color: isDark ? 0x54485e : 0x7b7369,
        roughness: 0.9,
        metalness: 0.04,
      })
    )

    // Pillars & Stone Bases (Nemaki) — strictly vertical & coaxial so left/right sit dead-center
    ;[-2.2, 2.2].forEach((x) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.42, 0.74), stoneMat)
      base.position.set(x, 0.21, 0)
      base.castShadow = config.shadows
      base.receiveShadow = true
      toriiGroup.add(base)

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.335, 0.14, 24), trimMat)
      collar.position.set(x, 0.49, 0)
      collar.castShadow = config.shadows
      collar.receiveShadow = true
      toriiGroup.add(collar)

      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.265, 3.92, 24), lacquerMat)
      pillar.position.set(x, 2.48, 0)
      pillar.castShadow = config.shadows
      pillar.receiveShadow = true
      toriiGroup.add(pillar)
    })

    // Nuki (horizontal tie beam: y 3.51 → 3.79, z -0.11 → +0.11)
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.28, 0.22), lacquerMat)
    nuki.position.set(0, 3.65, 0)
    nuki.castShadow = config.shadows
    toriiGroup.add(nuki)

    // Shimaki & Kasagi top beams with upturned ends (flush, no overlap Z-fighting)
    // Shimaki: y 4.29 → 4.55, z -0.21 → +0.21
    const shimaki = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.26, 0.42), lacquerMat)
    shimaki.position.set(0, 4.42, 0)
    shimaki.castShadow = config.shadows
    toriiGroup.add(shimaki)

    // Kasagi: y 4.55 → 4.77, z -0.28 → +0.28
    const kasagi = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 0.56), trimMat)
    kasagi.position.set(0, 4.66, 0)
    kasagi.castShadow = config.shadows
    toriiGroup.add(kasagi)

    ;[-3.68, 3.68].forEach((x) => {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.24, 0.58), trimMat)
      tip.position.set(x, 4.78, 0)
      tip.rotation.z = x > 0 ? 0.24 : -0.24
      toriiGroup.add(tip)
    })

    // Gakuzuka structural strut seated cleanly inside the Nuki–Shimaki gap (y 3.79 → 4.29)
    const gakuzuka = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.18), stoneMat)
    gakuzuka.position.set(0, 4.04, 0)
    toriiGroup.add(gakuzuka)

    // Framed Hen-gaku center plaque mounted cleanly in FRONT of Shimaki (z > 0.21) to prevent clipping/z-fighting
    const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.06), trimMat)
    plaqueFrame.position.set(0, 4.04, 0.25)
    toriiGroup.add(plaqueFrame)

    const plaqueCanvas = document.createElement("canvas")
    plaqueCanvas.width = 256
    plaqueCanvas.height = 256
    const pCtx = plaqueCanvas.getContext("2d")!
    pCtx.fillStyle = isDark ? "#1d1421" : "#3a312c"
    pCtx.fillRect(0, 0, 256, 256)
    pCtx.strokeStyle = isDark ? "#a38fb8" : "#d4a648"
    pCtx.lineWidth = 10
    pCtx.strokeRect(14, 14, 228, 228)
    pCtx.fillStyle = isDark ? "#f3e8ff" : "#f6dca2"
    pCtx.font = "bold 124px serif"
    pCtx.textAlign = "center"
    pCtx.textBaseline = "middle"
    pCtx.fillText("始", 128, 134)
    const plaqueTex = new THREE.CanvasTexture(plaqueCanvas)
    plaqueTex.colorSpace = THREE.SRGBColorSpace

    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.52, 0.03), stoneMat)
    plaque.position.set(0, 4.04, 0.295)
    toriiGroup.add(plaque)

    const plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.5),
      new THREE.MeshBasicMaterial({ map: plaqueTex, toneMapped: false })
    )
    plaqueFace.position.set(0, 4.04, 0.312)
    toriiGroup.add(plaqueFace)

    // ── Cinematic Video Screen Altar inside the Torii Arch (hidden until Suzu bell is rung 5×!) ──
    const screenFrame = new THREE.Group()
    screenFrame.position.set(0, 3.25, -2.1)
    screenFrame.scale.set(0.92, 0.04, 1)
    screenFrame.visible = false
    scene.add(screenFrame)
    let screenRevealAnim = screenRevealedRef.current ? 1 : 0

    const frameBorder = new THREE.Mesh(new THREE.BoxGeometry(3.76, 2.24, 0.12), trimMat)
    frameBorder.castShadow = config.shadows
    screenFrame.add(frameBorder)

    const placeholder = createPlaceholderScreenCanvas(isDark)
    const placeholderTex = new THREE.CanvasTexture(placeholder.canvas)
    placeholderTex.colorSpace = THREE.SRGBColorSpace

    // Instant JPEG poster texture (loads in <10ms on both Hanami & Yūrei without waiting for GOP seeks)
    let posterTex: THREE.Texture | null = null
    let posterImgLoaded = false
    if (activePosterSrc) {
      const loader = new THREE.TextureLoader()
      posterTex = loader.load(activePosterSrc, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.minFilter = THREE.LinearFilter
        tex.magFilter = THREE.LinearFilter
        tex.needsUpdate = true
        posterImgLoaded = true
        posterSettledRef.current = true
      })
    }

    let videoTex: THREE.VideoTexture | null = null
    let lastUploadedVideoTime = -1
    if (videoRef.current) {
      videoTex = new THREE.VideoTexture(videoRef.current)
      videoTex.colorSpace = THREE.SRGBColorSpace
      videoTex.minFilter = THREE.LinearFilter
      videoTex.magFilter = THREE.LinearFilter
      videoTex.generateMipmaps = false
    }

    const screenMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0x16101d : 0xf4e8d6,
      toneMapped: false,
    })
    const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.56, 2.0), screenMat)
    screenPlane.position.z = 0.068
    screenFrame.add(screenPlane)

    // Cross-fade veil holding the Hanami/Yurei emblem smoothly while the video frame loads & seeks
    const veilMat = new THREE.MeshBasicMaterial({
      map: placeholderTex,
      transparent: true,
      opacity: 1,
      toneMapped: false,
      depthWrite: false,
    })
    const veilPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.565, 2.005), veilMat)
    veilPlane.position.z = 0.074
    screenFrame.add(veilPlane)
    let videoReveal = 0
    let lastElapsed = 0

    // ── Interactive Object 1: Hanging Suzu Bell on right outer Nuki overhang (clear of video screen) ──
    const bellPivot = new THREE.Group()
    bellPivot.position.set(2.92, 3.52, -1.6)
    scene.add(bellPivot)

    const bellRingMount = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.018, 10, 20),
      trimMat
    )
    bellRingMount.position.y = -0.02
    bellRingMount.rotation.y = Math.PI / 2
    bellPivot.add(bellRingMount)

    const bellCord = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.54, 10), trimMat)
    bellCord.position.y = -0.29
    bellPivot.add(bellCord)

    const bellMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 20),
      new THREE.MeshStandardMaterial({
        color: isDark ? 0xd9c2ff : 0xeab308,
        emissive: isDark ? 0x7f1d1d : 0x854d0e,
        emissiveIntensity: 0.25,
        metalness: 0.88,
        roughness: 0.2,
      })
    )
    bellMesh.position.y = -0.68
    bellMesh.castShadow = config.shadows
    bellPivot.add(bellMesh)

    // Subtle expanding resonance ring around the Suzu bell on each click
    const bellRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xf87171 : 0xfcd34d,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    )
    const bellPulseRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.26, 0.34, 28)),
      bellRingMat
    )
    bellPulseRing.position.set(2.92, 2.84, -1.55)
    bellPulseRing.visible = false
    scene.add(bellPulseRing)
    let bellPulseAge = 99

    let bellAngle = 0
    let bellVel = 0

    // ── Interactive Object 2: Spirit Orb Shrine Pedestal (Cradle) & Awakenable Guide Orb ──
    const orbDockX = -2.35
    const orbDockZ = 1.35
    const orbDockedY = 0.88 // resting snug inside the lotus cradle
    const orbFlightY = 1.18 // hovering height once awakened by clicking the pedestal/orb

    const orbPedestal = new THREE.Group()
    orbPedestal.position.set(orbDockX, 0, orbDockZ)
    scene.add(orbPedestal)

    // Stepped hexagonal stone altar base
    const orbBaseStep = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.56, 0.66, 0.14, 6)),
      stoneMat
    )
    orbBaseStep.position.y = 0.07
    orbBaseStep.castShadow = config.shadows
    orbBaseStep.receiveShadow = true
    orbPedestal.add(orbBaseStep)

    const orbPlinth = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.42, 0.44, 6)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: graniteTex,
          color: isDark ? 0x6f607a : 0xd5cbb8,
          roughness: 0.86,
          metalness: 0.05,
        })
      )
    )
    orbPlinth.position.y = 0.36
    orbPlinth.castShadow = config.shadows
    orbPlinth.receiveShadow = true
    orbPedestal.add(orbPlinth)

    // Ornate trim collar & cupped lotus cradle ring holding the orb
    const orbCollar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.42, 0.34, 0.09, 12)),
      trimMat
    )
    orbCollar.position.y = 0.6
    orbPedestal.add(orbCollar)

    const orbCradleRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.34, 0.032, 10, 24)),
      trimMat
    )
    orbCradleRing.rotation.x = Math.PI / 2
    orbCradleRing.position.y = 0.68
    orbPedestal.add(orbCradleRing)

    // 4 curved ornamental cradle prongs cupping the Spirit Orb
    const prongGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.34, 0.055))
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + Math.PI / 4
      const prong = new THREE.Mesh(prongGeo, trimMat)
      prong.position.set(Math.cos(ang) * 0.31, 0.78, Math.sin(ang) * 0.31)
      prong.rotation.set(Math.sin(ang) * 0.34, 0, -Math.cos(ang) * 0.34)
      orbPedestal.add(prong)
    }

    // Subtle ground seal ring around the pedestal (pulses invitingly while docked or to recall)
    const orbDockRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xff5a5a : 0xf5b942,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    const orbDockRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.68, 0.82, 32)),
      orbDockRingMat
    )
    orbDockRing.rotation.x = -Math.PI / 2
    orbDockRing.position.y = 0.018
    orbPedestal.add(orbDockRing)

    // Generous invisible hitbox covering the pedestal + cradle for easy clicking
    const orbPedestalHit = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.72, 0.72, 1.25, 12)),
      trackMat(new THREE.MeshBasicMaterial({ visible: false }))
    )
    orbPedestalHit.position.y = 0.62
    orbPedestal.add(orbPedestalHit)

    // The Spirit Orb itself — starts peacefully docked inside the cradle until clicked!
    const orbGroup = new THREE.Group()
    orbGroup.position.set(orbDockX, orbDockedY, orbDockZ)
    scene.add(orbGroup)

    const orbCoreMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: isDark ? 0xff9b71 : 0xfff3c4,
        emissive: isDark ? 0xef4444 : 0xf59e0b,
        emissiveIntensity: isDark ? 1.55 : 1.05,
        roughness: 0.15,
        metalness: 0.1,
      })
    )
    const orbCore = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 24, 24)), orbCoreMat)
    orbGroup.add(orbCore)

    const orbCageMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: isDark ? 0xf87171 : 0xd4a648,
        wireframe: true,
        emissive: isDark ? 0x991b1b : 0xb45309,
        emissiveIntensity: 0.45,
      })
    )
    const orbCage = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.36, 0)),
      orbCageMat
    )
    orbGroup.add(orbCage)

    const orbLight = new THREE.PointLight(
      isDark ? 0xff3b30 : 0xffc857,
      isDark ? 7.2 : 4.5,
      11,
      1.6
    )
    orbGroup.add(orbLight)

    // ── Tahap 2 (Hanami 20× Bell Gift): Golden Sakura Orb Halo & Floating Sky Lanterns ──
    const orbBaseCoreCol = new THREE.Color(isDark ? 0xff9b71 : 0xfff3c4)
    const orbBaseCoreEmissive = new THREE.Color(isDark ? 0xef4444 : 0xf59e0b)
    const orbBaseCageCol = new THREE.Color(isDark ? 0xf87171 : 0xd4a648)
    const orbBaseCageEmissive = new THREE.Color(isDark ? 0x991b1b : 0xb45309)
    const orbBaseLightCol = new THREE.Color(isDark ? 0xff3b30 : 0xffc857)
    const orbGoldCoreCol = new THREE.Color(0xfffbeb)
    const orbGoldCoreEmissive = new THREE.Color(0xffb703)
    const orbGoldCageCol = new THREE.Color(0xfda4af)
    const orbGoldCageEmissive = new THREE.Color(0xf59e0b)
    const orbGoldLightCol = new THREE.Color(0xffd166)

    const orbHaloGroup = new THREE.Group()
    orbHaloGroup.visible = false
    orbGroup.add(orbHaloGroup)

    const orbHaloRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffd166,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    const orbHaloOuter = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.47, 0.014, 8, 40)),
      orbHaloRingMat
    )
    orbHaloOuter.rotation.x = Math.PI * 0.42
    orbHaloGroup.add(orbHaloOuter)

    const orbHaloInner = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.39, 0.01, 8, 36)),
      orbHaloRingMat
    )
    orbHaloInner.rotation.y = Math.PI * 0.35
    orbHaloInner.rotation.x = Math.PI * 0.18
    orbHaloGroup.add(orbHaloInner)

    const orbSparkGeo = trackGeo(new THREE.OctahedronGeometry(0.036, 0))
    const orbSparkMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffccd5,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    const orbSparkNodes: THREE.Mesh[] = []
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2
      const sp = new THREE.Mesh(orbSparkGeo, orbSparkMat)
      sp.position.set(Math.cos(ang) * 0.48, (i % 2 === 0 ? 1 : -1) * 0.08, Math.sin(ang) * 0.48)
      orbHaloGroup.add(sp)
      orbSparkNodes.push(sp)
    }

    // Floating Sakura Matsuri Sky Lanterns (built only in Hanami mode for zero overhead in Yūrei)
    interface SkyLanternItem {
      group: THREE.Group
      baseX: number
      baseZ: number
      y: number
      speed: number
      swayAmp: number
      phase: number
      rotSpeed: number
    }
    const matsuriLanternsGroup = new THREE.Group()
    matsuriLanternsGroup.visible = false
    scene.add(matsuriLanternsGroup)
    const skyLanterns: SkyLanternItem[] = []
    let matsuriBlend = matsuriActiveRef.current && !isDark ? 1 : 0
    let matsuriCineAge = -1
    let matsuriCineChime2 = false
    let matsuriCineChime3 = false
    let matsuriCineCaptionLast = ""
    const MATSURI_CINE_DURATION = 6.9
    let skyLanternBodyMat: THREE.MeshBasicMaterial | null = null
    let skyLanternRimMat: THREE.MeshBasicMaterial | null = null
    let skyLanternFlameMat: THREE.MeshBasicMaterial | null = null

    if (!isDark) {
      const slCanvas = document.createElement("canvas")
      slCanvas.width = 128
      slCanvas.height = 160
      const slCtx = slCanvas.getContext("2d")!
      const slGrad = slCtx.createLinearGradient(0, 0, 0, 160)
      slGrad.addColorStop(0, "#ffe4b5")
      slGrad.addColorStop(0.45, "#ffc97a")
      slGrad.addColorStop(0.85, "#ff9e52")
      slGrad.addColorStop(1, "#ffefcf")
      slCtx.fillStyle = slGrad
      slCtx.fillRect(0, 0, 128, 160)
      // Delicate bamboo ribs
      slCtx.strokeStyle = "rgba(180,92,42,0.22)"
      slCtx.lineWidth = 2
      for (let x = 22; x < 128; x += 28) {
        slCtx.beginPath()
        slCtx.moveTo(x, 0)
        slCtx.lineTo(x, 160)
        slCtx.stroke()
      }
      // Subtle painted sakura petal mark
      slCtx.fillStyle = "rgba(190,62,74,0.28)"
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2 - Math.PI / 2
        slCtx.beginPath()
        slCtx.ellipse(
          64 + Math.cos(pa) * 12,
          78 + Math.sin(pa) * 12,
          8,
          4.5,
          pa,
          0,
          Math.PI * 2
        )
        slCtx.fill()
      }
      const slTex = new THREE.CanvasTexture(slCanvas)
      slTex.colorSpace = THREE.SRGBColorSpace
      disposables.push(slTex)

      const skyLanternCount = config.particleCount > 100 ? 28 : config.particleCount > 50 ? 18 : 12
      const slBodyGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.17, 0.44, 8, 1, false))
      const slRimGeo = trackGeo(new THREE.TorusGeometry(0.175, 0.015, 6, 16))
      const slFlameGeo = trackGeo(new THREE.SphereGeometry(0.055, 8, 8))

      skyLanternBodyMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: slTex,
          color: 0xffe8bd,
          transparent: true,
          opacity: 0,
        })
      )
      skyLanternRimMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x9c4e24,
          transparent: true,
          opacity: 0,
        })
      )
      skyLanternFlameMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xfff8dc,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )

      for (let i = 0; i < skyLanternCount; i++) {
        const angle = (i / skyLanternCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25
        const dist = 5.4 + Math.random() * 12.8
        const baseX = Math.cos(angle) * dist
        const baseZ = Math.sin(angle) * dist - 1.2
        const lGroup = new THREE.Group()
        const scale = 0.72 + Math.random() * 0.56
        lGroup.scale.setScalar(scale)

        const body = new THREE.Mesh(slBodyGeo, skyLanternBodyMat)
        lGroup.add(body)
        const rim = new THREE.Mesh(slRimGeo, skyLanternRimMat)
        rim.rotation.x = Math.PI / 2
        rim.position.y = -0.22
        lGroup.add(rim)
        const flame = new THREE.Mesh(slFlameGeo, skyLanternFlameMat)
        flame.position.y = -0.18
        lGroup.add(flame)

        const startY = 1.2 + Math.random() * 11.5
        lGroup.position.set(baseX, startY, baseZ)
        matsuriLanternsGroup.add(lGroup)
        skyLanterns.push({
          group: lGroup,
          baseX,
          baseZ,
          y: startY,
          speed: 0.42 + Math.random() * 0.42,
          swayAmp: 0.28 + Math.random() * 0.36,
          phase: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.22,
        })
      }
    }

    // ── Tahap 3 (Yūrei 20× Bell Spam): Menacing Patrolling Guardian Oni & Camera Shake ──
    const oniGroup = new THREE.Group()
    oniGroup.visible = false
    scene.add(oniGroup)
    const oniBodyPivot = new THREE.Group()
    oniGroup.add(oniBodyPivot)
    let oniPresence = oniActiveRef.current && isDark ? 1 : 0
    let oniPatrolAngle = -0.35 // Starts near the bell flank after jumpscare!
    let oniPauseTimer = 0
    let oniAggroAge = 99
    let oniShakeAge = 99
    let oniShakePower = 0
    let oniLeftEyeMat: THREE.MeshBasicMaterial | null = null
    let oniRightEyeMat: THREE.MeshBasicMaterial | null = null
    let oniAuraRing: THREE.Mesh | null = null
    let oniAuraMat: THREE.MeshBasicMaterial | null = null
    let oniLight: THREE.PointLight | null = null
    let oniRightArmPivot: THREE.Group | null = null
    let oniLeftArmPivot: THREE.Group | null = null
    const oniSkirtStrips: THREE.Mesh[] = []

    if (isDark) {
      // Procedural painted Shiro Oni face mask texture
      const maskCanvas = document.createElement("canvas")
      maskCanvas.width = 128
      maskCanvas.height = 160
      const mCtx = maskCanvas.getContext("2d")!
      mCtx.clearRect(0, 0, 128, 160)
      // Bone-ivory mask silhouette
      const mGrad = mCtx.createRadialGradient(64, 72, 12, 64, 82, 76)
      mGrad.addColorStop(0, "#f5ebe0")
      mGrad.addColorStop(0.65, "#d8c7be")
      mGrad.addColorStop(1, "#7a5e63")
      mCtx.fillStyle = mGrad
      mCtx.beginPath()
      mCtx.moveTo(64, 14)
      mCtx.quadraticCurveTo(116, 28, 112, 82)
      mCtx.quadraticCurveTo(106, 138, 64, 150)
      mCtx.quadraticCurveTo(22, 138, 16, 82)
      mCtx.quadraticCurveTo(12, 28, 64, 14)
      mCtx.closePath()
      mCtx.fill()
      // Crimson kabuki war markings
      mCtx.strokeStyle = "#991b1b"
      mCtx.lineWidth = 4
      mCtx.beginPath()
      mCtx.moveTo(28, 52)
      mCtx.lineTo(54, 64)
      mCtx.moveTo(100, 52)
      mCtx.lineTo(74, 64)
      mCtx.moveTo(26, 98)
      mCtx.quadraticCurveTo(46, 88, 56, 102)
      mCtx.moveTo(102, 98)
      mCtx.quadraticCurveTo(82, 88, 72, 102)
      mCtx.stroke()
      // Sunken dark eye sockets
      mCtx.fillStyle = "#160a0d"
      mCtx.beginPath()
      mCtx.ellipse(42, 70, 15, 10, -0.18, 0, Math.PI * 2)
      mCtx.fill()
      mCtx.beginPath()
      mCtx.ellipse(86, 70, 15, 10, 0.18, 0, Math.PI * 2)
      mCtx.fill()
      // Snarling oni jaw & sharp fangs
      mCtx.fillStyle = "#1b0a0e"
      mCtx.beginPath()
      mCtx.moveTo(32, 114)
      mCtx.quadraticCurveTo(64, 104, 96, 114)
      mCtx.quadraticCurveTo(90, 136, 64, 134)
      mCtx.quadraticCurveTo(38, 136, 32, 114)
      mCtx.closePath()
      mCtx.fill()
      mCtx.fillStyle = "#fef3c7"
      ;[38, 52, 64, 76, 90].forEach((tx, idx) => {
        const len = idx === 0 || idx === 4 ? 11 : 7
        mCtx.beginPath()
        mCtx.moveTo(tx - 5, 114)
        mCtx.lineTo(tx, 114 + len)
        mCtx.lineTo(tx + 5, 114)
        mCtx.closePath()
        mCtx.fill()
      })
      const maskTex = new THREE.CanvasTexture(maskCanvas)
      maskTex.colorSpace = THREE.SRGBColorSpace
      disposables.push(maskTex)

      const oniRobeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x1a0e18,
          emissive: 0x3f0a12,
          emissiveIntensity: 0.35,
          roughness: 0.85,
          metalness: 0.18,
          side: THREE.DoubleSide,
        })
      )
      const oniArmorMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x2b161e,
          emissive: 0x5c0c14,
          emissiveIntensity: 0.28,
          roughness: 0.48,
          metalness: 0.65,
        })
      )
      const oniHornMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe7d3ba,
          emissive: 0x7f1d1d,
          emissiveIntensity: 0.18,
          roughness: 0.35,
          metalness: 0.25,
        })
      )
      const oniIronMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x1c191f,
          roughness: 0.42,
          metalness: 0.85,
        })
      )
      const oniStudMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xdc2626,
          emissive: 0x991b1b,
          emissiveIntensity: 0.65,
          roughness: 0.3,
          metalness: 0.75,
        })
      )

      // Broad menacing torso & layered cloak
      const torso = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.42, 0.54, 1.38, 8)),
        oniRobeMat
      )
      torso.position.y = 1.48
      torso.castShadow = config.shadows
      oniBodyPivot.add(torso)

      // Jagged crimson-rimmed shoulder pauldrons
      const pauldronGeo = trackGeo(new THREE.ConeGeometry(0.32, 0.42, 5))
      ;[-1, 1].forEach((side) => {
        const pld = new THREE.Mesh(pauldronGeo, oniArmorMat)
        pld.position.set(side * 0.58, 2.02, 0)
        pld.rotation.z = side * -1.05
        oniBodyPivot.add(pld)
      })

      // Flared tattered kimono skirt strips that sway while patrolling
      const stripGeo = trackGeo(new THREE.PlaneGeometry(0.34, 0.96))
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        const strip = new THREE.Mesh(stripGeo, oniRobeMat)
        strip.position.set(Math.cos(a) * 0.46, 0.52, Math.sin(a) * 0.46)
        strip.rotation.y = -a + Math.PI / 2
        strip.rotation.x = 0.22
        oniBodyPivot.add(strip)
        oniSkirtStrips.push(strip)
      }

      // Towering head + floating Shiro Oni painted mask + glowing crimson slit eyes + twin curved horns
      const head = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.31, 14, 12)),
        oniRobeMat
      )
      head.position.set(0, 2.46, 0)
      oniBodyPivot.add(head)

      const maskPlaneMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: maskTex,
          transparent: true,
          alphaTest: 0.12,
          side: THREE.DoubleSide,
        })
      )
      const maskPlane = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(0.68, 0.78)),
        maskPlaneMat
      )
      maskPlane.position.set(0, 2.44, 0.31)
      oniBodyPivot.add(maskPlane)

      // Preload dedicated high-contrast horror Oni illustration for both instant jumpscare & 3D Oni face!
      const oniPreloadImg = new window.Image()
      oniPreloadImg.src = "/images/gate/oni-jumpscare.jpg"
      const oniTexLoader = new THREE.TextureLoader()
      oniTexLoader.load("/images/gate/oni-jumpscare.jpg", (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace
        disposables.push(loaded)
        maskPlaneMat.map = loaded
        maskPlaneMat.alphaTest = 0
        maskPlaneMat.blending = THREE.AdditiveBlending
        maskPlaneMat.opacity = 0.96
        maskPlaneMat.needsUpdate = true
      })

      const eyeGeo = trackGeo(new THREE.SphereGeometry(0.052, 8, 8))
      oniLeftEyeMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xff2238,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.95,
        })
      )
      oniRightEyeMat = oniLeftEyeMat.clone()
      trackMat(oniRightEyeMat)
      const eyeL = new THREE.Mesh(eyeGeo, oniLeftEyeMat)
      eyeL.scale.set(1.4, 0.6, 0.6)
      eyeL.position.set(-0.1, 2.48, 0.34)
      oniBodyPivot.add(eyeL)
      const eyeR = new THREE.Mesh(eyeGeo, oniRightEyeMat)
      eyeR.scale.set(1.4, 0.6, 0.6)
      eyeR.position.set(0.1, 2.48, 0.34)
      oniBodyPivot.add(eyeR)

      // Twin fierce curved Oni horns
      const hornGeo = trackGeo(new THREE.ConeGeometry(0.075, 0.48, 7))
      ;[-1, 1].forEach((side) => {
        const horn = new THREE.Mesh(hornGeo, oniHornMat)
        horn.position.set(side * 0.22, 2.82, 0.14)
        horn.rotation.z = side * -0.44
        horn.rotation.x = 0.28
        oniBodyPivot.add(horn)
      })

      // Left arm (swaying free)
      oniLeftArmPivot = new THREE.Group()
      oniLeftArmPivot.position.set(-0.56, 1.94, 0)
      oniBodyPivot.add(oniLeftArmPivot)
      const lArm = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.09, 0.86, 6)),
        oniArmorMat
      )
      lArm.position.y = -0.38
      oniLeftArmPivot.add(lArm)

      // Right arm wielding a heavy spiked iron Kanabō war club!
      oniRightArmPivot = new THREE.Group()
      oniRightArmPivot.position.set(0.58, 1.94, 0)
      oniBodyPivot.add(oniRightArmPivot)
      const rArm = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.09, 0.84, 6)),
        oniArmorMat
      )
      rArm.position.y = -0.36
      oniRightArmPivot.add(rArm)

      const clubGroup = new THREE.Group()
      clubGroup.position.set(0.06, -0.74, 0.12)
      clubGroup.rotation.x = -1.12
      oniRightArmPivot.add(clubGroup)
      const clubBody = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.055, 1.65, 8)),
        oniIronMat
      )
      clubBody.position.y = 0.62
      clubGroup.add(clubBody)
      const studGeo = trackGeo(new THREE.OctahedronGeometry(0.055, 0))
      for (let r = 0; r < 3; r++) {
        for (let s = 0; s < 4; s++) {
          const sa = (s / 4) * Math.PI * 2 + r * 0.4
          const stud = new THREE.Mesh(studGeo, oniStudMat)
          stud.position.set(Math.cos(sa) * 0.115, 0.72 + r * 0.24, Math.sin(sa) * 0.115)
          clubGroup.add(stud)
        }
      }

      // Ground crimson sealing ring & dramatic red aura light following the Oni
      oniAuraMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
      oniAuraRing = new THREE.Mesh(
        trackGeo(new THREE.RingGeometry(0.68, 1.05, 32)),
        oniAuraMat
      )
      oniAuraRing.rotation.x = -Math.PI / 2
      oniAuraRing.position.y = 0.06
      oniGroup.add(oniAuraRing)

      oniLight = new THREE.PointLight(0xdc2626, 0, 9.5, 1.6)
      oniLight.position.set(0, 1.75, 0.4)
      oniGroup.add(oniLight)
    }

    // ── Step 1: Lightweight Shrine Courtyard Architecture (Shared Materials & InstancedMesh) ──
    const paleStoneMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: graniteTex,
        color: isDark ? 0x73647f : 0xd9cebc,
        roughness: 0.88,
        metalness: 0.04,
      })
    )
    const pathStoneMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: graniteTex,
        color: isDark ? 0x4b3e57 : 0xa89b8a,
        roughness: 0.86,
        metalness: 0.05,
      })
    )
    const mossMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: isDark ? 0x46394c : 0x6f8454,
        roughness: 0.94,
        metalness: 0.02,
      })
    )
    const woodRopeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: isDark ? 0x4b1d24 : 0x9c7c48,
        roughness: 0.88,
        metalness: 0.05,
      })
    )

    // 1A. Stepping-stone path (Tobi-ishi) from under the Torii gate to the front steps
    const steppingGeo = trackGeo(new THREE.CylinderGeometry(0.56, 0.62, 0.06, 9))
    const steppingCoords: Array<{ x: number; z: number; sx: number; sz: number; ry: number }> = [
      { x: 0.0, z: -0.92, sx: 1.48, sz: 0.78, ry: 0.04 },
      { x: -0.14, z: -0.05, sx: 1.24, sz: 0.74, ry: -0.18 },
      { x: 0.16, z: 0.82, sx: 1.32, sz: 0.76, ry: 0.14 },
      { x: -0.12, z: 1.74, sx: 1.2, sz: 0.74, ry: -0.12 },
      { x: 0.15, z: 2.66, sx: 1.28, sz: 0.76, ry: 0.2 },
      { x: -0.08, z: 3.58, sx: 1.36, sz: 0.78, ry: -0.08 },
      { x: 0.02, z: 4.55, sx: 1.72, sz: 0.86, ry: 0.0 },
    ]
    steppingCoords.forEach((s) => {
      const slab = new THREE.Mesh(steppingGeo, pathStoneMat)
      slab.position.set(s.x, 0.015, s.z)
      slab.scale.set(s.sx, 1, s.sz)
      slab.rotation.y = s.ry
      slab.receiveShadow = true
      scene.add(slab)
    })

    // 1B. Front carved stone approach steps (Ishidan) & outer pavers grounding the pedestal
    // Offset vertically & tucked cleanly behind the curved rim so zero faces are coplanar (no Z-fighting)
    const stepTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.84, 0.26, 0.92)), paleStoneMat)
    stepTop.position.set(0, -0.17, 5.76) // top y = -0.04 (4cm below pedestal y = 0), front z = 6.22
    stepTop.castShadow = config.shadows
    stepTop.receiveShadow = true
    scene.add(stepTop)

    const stepLower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.84, 0.24, 0.96)), pathStoneMat)
    stepLower.position.set(0, -0.35, 6.34) // top y = -0.23, bottom y = -0.47 (grounded below outerFloor -0.45)
    stepLower.castShadow = config.shadows
    stepLower.receiveShadow = true
    scene.add(stepLower)

    const curbGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.5, 1.54))
    ;[-1.565, 1.565].forEach((x) => {
      const curb = new THREE.Mesh(curbGeo, stoneMat)
      curb.position.set(x, -0.22, 6.06) // inner face ±1.425 clears step edges ±1.42
      curb.rotation.x = 0.18
      curb.castShadow = config.shadows
      curb.receiveShadow = true
      scene.add(curb)
    })

    const outerPaverGeo = trackGeo(new THREE.CylinderGeometry(0.72, 0.78, 0.06, 8))
    ;[
      { x: 0.0, z: 7.38, sx: 1.55, sz: 0.85, ry: 0.05 },
      { x: -0.18, z: 8.55, sx: 1.32, sz: 0.82, ry: -0.16 },
      { x: 0.14, z: 9.72, sx: 1.44, sz: 0.86, ry: 0.11 },
    ].forEach((p) => {
      const paver = new THREE.Mesh(outerPaverGeo, pathStoneMat)
      paver.position.set(p.x, -0.43, p.z)
      paver.scale.set(p.sx, 1, p.sz)
      paver.rotation.y = p.ry
      paver.receiveShadow = true
      scene.add(paver)
    })

    // 1C. Entrance boundary bollards (Kekkai posts) framing the front walkway
    const bollardBaseGeo = trackGeo(new THREE.BoxGeometry(0.36, 0.16, 0.36))
    const bollardShaftGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.78, 0.24))
    const bollardCapGeo = trackGeo(new THREE.ConeGeometry(0.22, 0.16, 4))
    const bollardRingGeo = trackGeo(new THREE.BoxGeometry(0.265, 0.07, 0.265))
    ;[-1.72, 1.72].forEach((x) => {
      const postGroup = new THREE.Group()
      postGroup.position.set(x, 0, 4.92)

      const bBase = new THREE.Mesh(bollardBaseGeo, stoneMat)
      bBase.position.y = 0.08
      bBase.castShadow = config.shadows
      bBase.receiveShadow = true
      postGroup.add(bBase)

      const bShaft = new THREE.Mesh(bollardShaftGeo, paleStoneMat)
      bShaft.position.y = 0.55
      bShaft.castShadow = config.shadows
      bShaft.receiveShadow = true
      postGroup.add(bShaft)

      const bRing = new THREE.Mesh(bollardRingGeo, trimMat)
      bRing.position.y = 0.82
      postGroup.add(bRing)

      const bCap = new THREE.Mesh(bollardCapGeo, stoneMat)
      bCap.position.y = 1.02
      bCap.rotation.y = Math.PI / 4
      bCap.castShadow = config.shadows
      postGroup.add(bCap)

      scene.add(postGroup)
    })

    // 1D. Curved low stone fence (Tamagaki) framing left & right rear courtyard wings
    const fenceRadius = 4.92
    const postGeo = trackGeo(new THREE.BoxGeometry(0.2, 0.96, 0.2))
    const postTallGeo = trackGeo(new THREE.BoxGeometry(0.24, 1.12, 0.24))
    const postCapGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.08, 0.28))
    const balusterGeo = trackGeo(new THREE.BoxGeometry(0.065, 0.59, 0.065))

    const fenceWings: Array<[number, number]> = [
      [(172 * Math.PI) / 180, (238 * Math.PI) / 180], // back-left wing
      [(-58 * Math.PI) / 180, (8 * Math.PI) / 180], // back-right wing (mirror)
    ]
    const segmentsPerWing = 5
    const balustersPerSeg = 3
    const totalBalusters = fenceWings.length * segmentsPerWing * balustersPerSeg
    const balusterInst = new THREE.InstancedMesh(balusterGeo, paleStoneMat, totalBalusters)
    balusterInst.castShadow = config.shadows
    balusterInst.receiveShadow = true
    const dummy = new THREE.Object3D()
    let bIdx = 0

    fenceWings.forEach(([startDeg, endDeg]) => {
      const pts: Array<THREE.Vector3> = []
      for (let i = 0; i <= segmentsPerWing; i++) {
        const t = i / segmentsPerWing
        const ang = startDeg + (endDeg - startDeg) * t
        const px = Math.cos(ang) * fenceRadius
        const pz = Math.sin(ang) * fenceRadius
        pts.push(new THREE.Vector3(px, 0, pz))

        const isEnd = i === 0 || i === segmentsPerWing
        const post = new THREE.Mesh(isEnd ? postTallGeo : postGeo, paleStoneMat)
        post.position.set(px, isEnd ? 0.56 : 0.48, pz)
        post.rotation.y = -ang
        post.castShadow = config.shadows
        post.receiveShadow = true
        scene.add(post)

        const cap = new THREE.Mesh(postCapGeo, stoneMat)
        cap.position.set(px, isEnd ? 1.16 : 0.99, pz)
        cap.rotation.y = -ang
        cap.castShadow = config.shadows
        scene.add(cap)

        // Subtle ornamental accent ring on the inner end-post flanking the Torii gate
        if (isEnd) {
          const collar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.055, 0.26)), trimMat)
          collar.position.set(px, 0.94, pz)
          collar.rotation.y = -ang
          scene.add(collar)
        }
      }

      for (let i = 0; i < segmentsPerWing; i++) {
        const a = pts[i]
        const b = pts[i + 1]
        const dx = b.x - a.x
        const dz = b.z - a.z
        const segLen = Math.hypot(dx, dz)
        const midX = (a.x + b.x) * 0.5
        const midZ = (a.z + b.z) * 0.5
        const yaw = Math.atan2(dx, dz)

        // Top cap rail & lower base rail
        const topRail = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.16, 0.1, segLen + 0.04)),
          stoneMat
        )
        topRail.position.set(midX, 0.86, midZ)
        topRail.rotation.y = yaw
        topRail.castShadow = config.shadows
        topRail.receiveShadow = true
        scene.add(topRail)

        const lowRail = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.2, 0.24, segLen + 0.04)),
          pathStoneMat
        )
        lowRail.position.set(midX, 0.12, midZ)
        lowRail.rotation.y = yaw
        lowRail.castShadow = config.shadows
        lowRail.receiveShadow = true
        scene.add(lowRail)

        // Subtle decorative cord/tie bar along upper rail gap
        const tieBar = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.06, 0.05, segLen)),
          woodRopeMat
        )
        tieBar.position.set(midX, 0.66, midZ)
        tieBar.rotation.y = yaw
        scene.add(tieBar)

        // Vertical stone balusters via InstancedMesh
        for (let k = 1; k <= balustersPerSeg; k++) {
          const frac = k / (balustersPerSeg + 1)
          dummy.position.set(a.x + dx * frac, 0.525, a.z + dz * frac)
          dummy.rotation.set(0, yaw, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          balusterInst.setMatrixAt(bIdx++, dummy.matrix)
        }
      }
    })
    balusterInst.instanceMatrix.needsUpdate = true
    scene.add(balusterInst)

    // 1E. Smooth rounded mossy garden boulders (Niwa-ishi) harmonized with painterly anime foliage
    const rockTexCanvas = document.createElement("canvas")
    rockTexCanvas.width = 128
    rockTexCanvas.height = 128
    const rtCtx = rockTexCanvas.getContext("2d")!
    rtCtx.fillStyle = isDark ? "#4a3f54" : "#807a6f"
    rtCtx.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 65; i++) {
      const rx = (i * 71 + 17) % 128
      const ry = (i * 43 + 29) % 128
      const rr = 6 + (i % 5) * 4.5
      rtCtx.fillStyle = isDark
        ? i % 3 === 0 ? "rgba(96,80,112,0.28)" : "rgba(42,34,52,0.34)"
        : i % 3 === 0 ? "rgba(164,158,144,0.26)" : "rgba(92,86,76,0.24)"
      rtCtx.beginPath()
      rtCtx.arc(rx, ry, rr, 0, Math.PI * 2)
      rtCtx.fill()
    }
    const rockTex = new THREE.CanvasTexture(rockTexCanvas)
    rockTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(rockTex)
    const boulderMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: rockTex,
        roughness: 0.92,
        metalness: 0.03,
      })
    )
    const rockGeo = trackGeo(new THREE.DodecahedronGeometry(0.45, 1))
    const mossCapGeo = trackGeo(new THREE.SphereGeometry(0.36, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52))
    const rockClusters: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number; moss: boolean }> = [
      // Inner pedestal rim flanks
      { x: -4.22, y: 0.12, z: 2.38, sx: 1.05, sy: 0.62, sz: 0.88, ry: 0.6, moss: true },
      { x: -4.68, y: 0.08, z: 1.98, sx: 0.58, sy: 0.42, sz: 0.54, ry: 1.8, moss: false },
      { x: 4.28, y: 0.13, z: 2.24, sx: 1.12, sy: 0.64, sz: 0.9, ry: -0.9, moss: true },
      { x: 4.74, y: 0.08, z: 1.78, sx: 0.62, sy: 0.44, sz: 0.56, ry: 0.3, moss: false },
      // Rear corner grounding boulders tucked cleanly INSIDE the curved Tamagaki fence (r ≈ 4.17 < 4.92)
      { x: -2.85, y: 0.1, z: -3.05, sx: 0.82, sy: 0.5, sz: 0.72, ry: 1.1, moss: true },
      { x: 2.85, y: 0.1, z: -3.05, sx: 0.82, sy: 0.5, sz: 0.72, ry: -1.3, moss: true },
      // Outer courtyard edge boulders seated on outerFloor (y = -0.45)
      { x: -6.75, y: -0.22, z: 1.15, sx: 1.65, sy: 0.92, sz: 1.35, ry: 0.5, moss: true },
      { x: -7.25, y: -0.32, z: 0.25, sx: 0.95, sy: 0.62, sz: 0.88, ry: 2.1, moss: false },
      { x: 6.82, y: -0.2, z: 0.98, sx: 1.7, sy: 0.96, sz: 1.4, ry: -0.7, moss: true },
      { x: 7.38, y: -0.31, z: 0.12, sx: 0.98, sy: 0.64, sz: 0.9, ry: 1.4, moss: false },
      { x: -5.45, y: -0.18, z: -4.75, sx: 1.85, sy: 1.05, sz: 1.5, ry: 0.9, moss: true },
      { x: 5.58, y: -0.18, z: -4.65, sx: 1.8, sy: 1.02, sz: 1.45, ry: -1.1, moss: true },
    ]
    rockClusters.forEach((r) => {
      const rock = new THREE.Mesh(rockGeo, boulderMat)
      rock.position.set(r.x, r.y, r.z)
      rock.scale.set(r.sx, r.sy, r.sz)
      rock.rotation.set(0.08, r.ry, -0.04)
      rock.castShadow = config.shadows
      rock.receiveShadow = true
      scene.add(rock)

      if (r.moss) {
        const moss = new THREE.Mesh(mossCapGeo, mossMat)
        moss.position.set(r.x, r.y + r.sy * 0.12, r.z)
        moss.scale.set(r.sx * 1.08, r.sy * 0.88, r.sz * 1.05)
        moss.rotation.y = r.ry
        moss.receiveShadow = true
        scene.add(moss)
      }
    })

    // ── Step 2: Stylized Flanking Trees & Bamboo / Dark Pine Silhouettes ──
    const swayingFoliage: Array<{
      obj: THREE.Object3D
      baseRotZ: number
      baseRotX: number
      phase: number
      amp: number
      speed: number
    }> = []
    const driftingMist: Array<{
      obj: THREE.Mesh
      baseX: number
      baseZ: number
      baseOpacity: number
      phase: number
    }> = []

    const treePositions: Array<{ x: number; z: number; scale: number; rotY: number; lean: number }> = [
      { x: -5.85, z: -2.55, scale: 1.12, rotY: 0.35, lean: 0.08 },
      { x: 5.85, z: -2.4, scale: 1.08, rotY: -2.6, lean: -0.07 },
      { x: -4.45, z: -6.15, scale: 0.96, rotY: 1.1, lean: 0.05 },
      { x: 4.55, z: -6.05, scale: 0.92, rotY: -0.8, lean: -0.05 },
    ]

    // Shared painterly anime foliage texture builders (Hanami: Option A + C)
    let sakuraCardTex: THREE.CanvasTexture | null = null
    let weepingStrandTex: THREE.CanvasTexture | null = null
    let bambooSprayTex: THREE.CanvasTexture | null = null

    if (!isDark) {
      // 1) Painterly cherry blossom cluster card (hundreds of tiny 5-petal blooms + sunlit highlights)
      const sCanvas = document.createElement("canvas")
      sCanvas.width = 256
      sCanvas.height = 256
      const sCtx = sCanvas.getContext("2d")!
      sCtx.clearRect(0, 0, 256, 256)

      // Delicate inner dark cherry twigs
      sCtx.strokeStyle = "#5c3b38"
      sCtx.lineCap = "round"
      ;[
        [128, 224, 96, 152, 58, 108],
        [128, 224, 158, 148, 198, 104],
        [128, 176, 128, 118, 126, 62],
      ].forEach(([x0, y0, cx, cy, x1, y1], ti) => {
        sCtx.lineWidth = ti === 2 ? 3.5 : 4.2
        sCtx.beginPath()
        sCtx.moveTo(x0, y0)
        sCtx.quadraticCurveTo(cx, cy, x1, y1)
        sCtx.stroke()
      })

      const drawSakuraBloom = (
        ctx: CanvasRenderingContext2D,
        bx: number,
        by: number,
        r: number,
        rot: number,
        petalFill: string,
        coreFill: string
      ) => {
        ctx.save()
        ctx.translate(bx, by)
        ctx.rotate(rot)
        ctx.fillStyle = petalFill
        for (let p = 0; p < 5; p++) {
          ctx.save()
          ctx.rotate((p * Math.PI * 2) / 5)
          ctx.beginPath()
          ctx.ellipse(0, -r * 0.56, r * 0.38, r * 0.54, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
        ctx.fillStyle = coreFill
        ctx.beginPath()
        ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // Soft cloudy under-mass so blossoms stay plush from a distance
      const puffCenters = [
        [128, 124, 62, "rgba(232,140,168,0.88)"],
        [82, 136, 48, "rgba(238,154,180,0.86)"],
        [174, 134, 48, "rgba(230,136,164,0.86)"],
        [104, 88, 44, "rgba(246,184,202,0.88)"],
        [154, 86, 44, "rgba(246,184,202,0.88)"],
        [128, 68, 38, "rgba(255,218,228,0.9)"],
      ] as const
      puffCenters.forEach(([px, py, pr, col]) => {
        const g = sCtx.createRadialGradient(px, py - pr * 0.18, pr * 0.1, px, py, pr)
        g.addColorStop(0, col)
        g.addColorStop(0.76, col)
        g.addColorStop(1, "rgba(245,172,194,0)")
        sCtx.fillStyle = g
        sCtx.beginPath()
        sCtx.arc(px, py, pr, 0, Math.PI * 2)
        sCtx.fill()
      })

      // Paint 64 crisp layered 5-petal blooms (deeper rose underneath, luminous white-pink on top)
      for (let i = 0; i < 64; i++) {
        const a = ((i * 137.508) * Math.PI) / 180
        const rad = Math.sqrt(i / 64) * 86
        const bx = 128 + Math.cos(a) * rad * 1.1
        const by = 118 + Math.sin(a) * rad * 0.86
        const r = 10 + (i % 4) * 2.8
        const isTop = by < 122
        const fill =
          by > 150
            ? "#e884a3"
            : isTop && i % 2 === 0
              ? "#fff3f7"
              : i % 3 === 0
                ? "#f9c6d6"
                : "#f4a3bd"
        const core = isTop ? "#e06d8f" : "#c74e74"
        drawSakuraBloom(sCtx, bx, by, r, i * 0.9, fill, core)
      }
      sakuraCardTex = new THREE.CanvasTexture(sCanvas)
      sakuraCardTex.colorSpace = THREE.SRGBColorSpace
      disposables.push(sakuraCardTex)

      // 2) Weeping Shidarezakura cascading blossom strands (Option C accent!)
      const wCanvas = document.createElement("canvas")
      wCanvas.width = 128
      wCanvas.height = 256
      const wCtx = wCanvas.getContext("2d")!
      wCtx.clearRect(0, 0, 128, 256)
      const strandXs = [22, 46, 68, 90, 108]
      strandXs.forEach((sx, si) => {
        const maxLen = 148 + ((si * 43) % 88)
        // Thin trailing stem
        wCtx.strokeStyle = "rgba(110, 68, 66, 0.72)"
        wCtx.lineWidth = 1.6
        wCtx.beginPath()
        wCtx.moveTo(sx, 6)
        wCtx.quadraticCurveTo(sx + Math.sin(si * 2.1) * 8, maxLen * 0.5, sx + (si % 2 === 0 ? -4 : 5), maxLen)
        wCtx.stroke()
        // Cascading petals tapering down the strand
        const steps = 11 + (si % 4)
        for (let k = 0; k < steps; k++) {
          const t = k / steps
          const py = 12 + t * (maxLen - 12)
          const px = sx + Math.sin(t * 5.2 + si * 1.4) * 5.5
          const pr = (1 - t * 0.52) * (9.5 + (k % 2) * 2.5)
          const pFill = k % 3 === 0 ? "#fff4f7" : k % 2 === 0 ? "#fac4d4" : "#f099b6"
          drawSakuraBloom(wCtx, px, py, pr, k * 1.1 + si, pFill, "#d65d82")
        }
      })
      weepingStrandTex = new THREE.CanvasTexture(wCanvas)
      weepingStrandTex.colorSpace = THREE.SRGBColorSpace
      disposables.push(weepingStrandTex)

      // 3) Feathery pointed Bamboo leaf spray card (zero triangular cones!)
      const bCanvas = document.createElement("canvas")
      bCanvas.width = 256
      bCanvas.height = 256
      const bCtx = bCanvas.getContext("2d")!
      bCtx.clearRect(0, 0, 256, 256)

      // Slender branching twig base at bottom-center (128, 240)
      bCtx.strokeStyle = "#486b3a"
      bCtx.lineWidth = 3.2
      bCtx.lineCap = "round"
      const twigs = [
        [128, 242, 118, 170, 82, 92],
        [128, 242, 138, 178, 180, 102],
        [128, 200, 128, 128, 128, 42],
        [118, 178, 86, 152, 42, 132],
        [138, 182, 174, 158, 214, 144],
      ]
      twigs.forEach(([x0, y0, cx, cy, x1, y1]) => {
        bCtx.beginPath()
        bCtx.moveTo(x0, y0)
        bCtx.quadraticCurveTo(cx, cy, x1, y1)
        bCtx.stroke()
      })

      const drawBambooBlade = (
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        len: number,
        wid: number,
        ang: number,
        col: string
      ) => {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(ang)
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(len * 0.35, -wid, len, 0)
        ctx.quadraticCurveTo(len * 0.35, wid, 0, 0)
        ctx.closePath()
        ctx.fill()
        // Subtle sunlit center vein
        ctx.strokeStyle = "rgba(218, 242, 178, 0.35)"
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(4, 0)
        ctx.lineTo(len * 0.85, 0)
        ctx.stroke()
        ctx.restore()
      }

      const bladePalette = ["#3f6934", "#558547", "#6f9f58", "#84b266"]
      const blades: Array<[number, number, number, number, number, number]> = [
        // Left spray
        [86, 104, 62, 10, -2.5, 0],
        [94, 118, 68, 10.5, -2.85, 1],
        [100, 138, 58, 9.5, -2.2, 2],
        [72, 138, 60, 9.5, 3.02, 1],
        [62, 132, 54, 8.5, -2.65, 3],
        [110, 158, 56, 9, -2.95, 0],
        // Right spray
        [170, 112, 64, 10, -0.58, 0],
        [164, 126, 68, 10.5, -0.22, 1],
        [156, 146, 58, 9.5, -0.88, 2],
        [184, 146, 62, 9.5, 0.14, 1],
        [192, 140, 54, 8.5, -0.35, 3],
        [146, 162, 56, 9, 0.08, 0],
        // Center upward feathery crown
        [128, 72, 62, 9.5, -1.78, 2],
        [128, 72, 58, 9.5, -1.32, 3],
        [128, 96, 66, 10.5, -2.05, 1],
        [128, 96, 64, 10.5, -1.05, 0],
        [128, 124, 62, 10, -2.35, 2],
        [128, 124, 60, 10, -0.78, 1],
        [124, 152, 52, 8.5, -2.6, 3],
        [132, 154, 52, 8.5, -0.45, 2],
        [128, 56, 52, 8, -1.56, 3],
      ]
      blades.forEach(([x, y, len, wid, ang, ci]) => {
        drawBambooBlade(bCtx, x, y, len, wid, ang, bladePalette[ci])
      })
      bambooSprayTex = new THREE.CanvasTexture(bCanvas)
      bambooSprayTex.colorSpace = THREE.SRGBColorSpace
      disposables.push(bambooSprayTex)
    }

    if (!isDark && sakuraCardTex && weepingStrandTex && bambooSprayTex) {
      // Hanami Option A + C: Sculpted curving Sakura trees with painterly blossom cards + weeping drapes!
      const barkMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x523930, roughness: 0.94, metalness: 0.02 })
      )
      const sakuraCardMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: sakuraCardTex,
          alphaTest: 0.36,
          side: THREE.DoubleSide,
          roughness: 0.78,
          metalness: 0.0,
          emissive: 0x3b1220,
          emissiveIntensity: 0.08,
        })
      )
      const sakuraWarmMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: sakuraCardTex,
          color: 0xfff0f4,
          alphaTest: 0.36,
          side: THREE.DoubleSide,
          roughness: 0.76,
          metalness: 0.0,
          emissive: 0x451a28,
          emissiveIntensity: 0.06,
        })
      )
      const weepingMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: weepingStrandTex,
          alphaTest: 0.32,
          side: THREE.DoubleSide,
          roughness: 0.8,
          metalness: 0.0,
        })
      )
      const bambooMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x5c894e, roughness: 0.68, metalness: 0.04 })
      )
      const bambooNodeMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x395830, roughness: 0.84, metalness: 0.02 })
      )
      const bambooLeafCardMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: bambooSprayTex,
          alphaTest: 0.34,
          side: THREE.DoubleSide,
          roughness: 0.74,
          metalness: 0.0,
        })
      )

      // Organic sweeping trunk + flared root + spreading boughs via TubeGeometry
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.05, 0),
        new THREE.Vector3(0.08, 0.9, 0.04),
        new THREE.Vector3(-0.08, 1.9, -0.05),
        new THREE.Vector3(0.12, 2.85, 0.04),
        new THREE.Vector3(0.05, 3.4, 0.0),
      ])
      const heroTrunkGeo = trackGeo(new THREE.TubeGeometry(trunkCurve, 10, 0.19, 7, false))
      const rootGeo = trackGeo(new THREE.ConeGeometry(0.38, 0.56, 7))
      const boughCurveA = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 2.35, 0.0),
        new THREE.Vector3(-0.68, 2.75, 0.25),
        new THREE.Vector3(-1.32, 3.12, 0.42),
      ])
      const boughCurveB = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.08, 2.52, -0.02),
        new THREE.Vector3(0.74, 2.9, -0.22),
        new THREE.Vector3(1.38, 3.22, -0.34),
      ])
      const boughCurveC = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.06, 2.72, 0.05),
        new THREE.Vector3(-0.22, 3.18, -0.68),
        new THREE.Vector3(-0.38, 3.46, -1.16),
      ])
      const boughGeoA = trackGeo(new THREE.TubeGeometry(boughCurveA, 8, 0.095, 6, false))
      const boughGeoB = trackGeo(new THREE.TubeGeometry(boughCurveB, 8, 0.09, 6, false))
      const boughGeoC = trackGeo(new THREE.TubeGeometry(boughCurveC, 8, 0.08, 6, false))

      const blossomPlaneGeo = trackGeo(new THREE.PlaneGeometry(2.35, 2.05))
      const weepingPlaneGeo = trackGeo(new THREE.PlaneGeometry(1.15, 2.15))

      // Crossed layered cluster placements forming a lush 360° anime canopy
      const cardClusters: Array<{ x: number; y: number; z: number; rx: number; ry: number; s: number; warm: boolean }> = [
        { x: 0.0, y: 3.72, z: 0.0, rx: -0.24, ry: 0.2, s: 1.24, warm: true },
        { x: 0.0, y: 3.78, z: 0.0, rx: -0.2, ry: 1.75, s: 1.22, warm: false },
        { x: 0.0, y: 4.18, z: 0.05, rx: -1.18, ry: 0.6, s: 1.08, warm: true },
        { x: -1.12, y: 3.22, z: 0.34, rx: -0.18, ry: 0.55, s: 0.96, warm: false },
        { x: -1.12, y: 3.28, z: 0.34, rx: -0.28, ry: 2.05, s: 0.92, warm: true },
        { x: 1.18, y: 3.3, z: -0.28, rx: -0.16, ry: -0.42, s: 0.98, warm: true },
        { x: 1.18, y: 3.34, z: -0.28, rx: -0.3, ry: 1.1, s: 0.94, warm: false },
        { x: -0.32, y: 3.56, z: -1.04, rx: -0.22, ry: 0.1, s: 0.92, warm: false },
        { x: 0.28, y: 3.44, z: 0.92, rx: -0.22, ry: 0.85, s: 0.88, warm: true },
      ]

      // Hanging Shidarezakura blossom drapes around outer edges (Option C!)
      const drapeSpots: Array<{ x: number; y: number; z: number; ry: number; s: number }> = [
        { x: -1.35, y: 2.52, z: 0.42, ry: 0.35, s: 0.96 },
        { x: -0.82, y: 2.44, z: 0.86, ry: 1.15, s: 0.84 },
        { x: 1.38, y: 2.58, z: -0.32, ry: -0.45, s: 0.96 },
        { x: 0.92, y: 2.46, z: 0.62, ry: 2.2, s: 0.82 },
        { x: -0.36, y: 2.68, z: -1.16, ry: 0.12, s: 0.88 },
      ]

      treePositions.forEach((tp, idx) => {
        const tree = new THREE.Group()
        tree.position.set(tp.x, -0.45, tp.z)
        tree.rotation.y = tp.rotY
        tree.scale.setScalar(tp.scale)

        const rootBase = new THREE.Mesh(rootGeo, barkMat)
        rootBase.position.y = 0.24
        rootBase.receiveShadow = true
        tree.add(rootBase)

        const trunk = new THREE.Mesh(heroTrunkGeo, barkMat)
        trunk.castShadow = config.shadows
        trunk.receiveShadow = true
        tree.add(trunk)

        ;[boughGeoA, boughGeoB, boughGeoC].forEach((bg) => {
          const bough = new THREE.Mesh(bg, barkMat)
          bough.castShadow = config.shadows
          tree.add(bough)
        })

        const crown = new THREE.Group()
        cardClusters.forEach((cc) => {
          const card = new THREE.Mesh(blossomPlaneGeo, cc.warm ? sakuraWarmMat : sakuraCardMat)
          card.position.set(cc.x, cc.y, cc.z)
          card.rotation.set(cc.rx, cc.ry, 0)
          card.scale.setScalar(cc.s)
          card.castShadow = config.shadows
          crown.add(card)
        })
        tree.add(crown)

        swayingFoliage.push({
          obj: crown,
          baseRotZ: 0,
          baseRotX: 0,
          phase: idx * 1.4,
          amp: 0.022,
          speed: 0.95,
        })

        // Each weeping curtain hangs & gently sways individually like Kyoto silk ribbons
        drapeSpots.forEach((ds, di) => {
          const pivot = new THREE.Group()
          pivot.position.set(ds.x, ds.y + 0.86, ds.z)
          pivot.rotation.y = ds.ry
          const drape = new THREE.Mesh(weepingPlaneGeo, weepingMat)
          drape.position.y = -0.86
          drape.scale.setScalar(ds.s)
          pivot.add(drape)
          tree.add(pivot)
          swayingFoliage.push({
            obj: pivot,
            baseRotZ: 0,
            baseRotX: 0,
            phase: idx * 1.3 + di * 0.9,
            amp: 0.055,
            speed: 1.25,
          })
        })

        scene.add(tree)
      })

      // Flanking Graceful Arching Bamboo Groves (Arashiyama curve + feathery leaf sprays!)
      const stalksPerCluster = config.shadows ? 7 : 5
      const bambooGroves = [
        { x: -7.15, z: -1.45, leanDir: 1 },
        { x: 7.2, z: -1.35, leanDir: -1 },
        { x: -6.9, z: -4.55, leanDir: 1 },
        { x: 6.95, z: -4.45, leanDir: -1 },
      ]
      const nodeGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.042, 7))
      const bambooCardGeo = trackGeo(new THREE.PlaneGeometry(1.55, 1.45))

      bambooGroves.forEach((grove, gIdx) => {
        const groveGroup = new THREE.Group()
        groveGroup.position.set(grove.x, -0.45, grove.z)

        for (let i = 0; i < stalksPerCluster; i++) {
          const ang = (i / stalksPerCluster) * Math.PI * 2 + gIdx * 0.5
          const dist = 0.24 + (i % 3) * 0.3
          const h = 3.35 + ((i * 7 + gIdx * 3) % 5) * 0.44
          const archX = grove.leanDir * (0.28 + (i % 3) * 0.14)
          const archZ = Math.sin(i * 1.9 + gIdx) * 0.22
          const stalkWrap = new THREE.Group()
          stalkWrap.position.set(Math.cos(ang) * dist, 0, Math.sin(ang) * dist)

          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(archX * 0.22, h * 0.35, archZ * 0.22),
            new THREE.Vector3(archX * 0.58, h * 0.72, archZ * 0.58),
            new THREE.Vector3(archX, h, archZ),
          ])
          const sGeo = trackGeo(new THREE.TubeGeometry(curve, 8, 0.056, 6, false))
          const stalk = new THREE.Mesh(sGeo, bambooMat)
          stalk.castShadow = config.shadows
          stalkWrap.add(stalk)

          // Crisp bamboo culm node rings along the curved stalk
          ;[0.22, 0.44, 0.66, 0.85].forEach((t) => {
            const p = curve.getPoint(t)
            const node = new THREE.Mesh(nodeGeo, bambooNodeMat)
            node.position.copy(p)
            stalkWrap.add(node)
          })

          // Crossed feathery bamboo leaf sprays at top 2–3 nodes (zero cone hats!)
          const sprayNodes = config.shadows ? [0.68, 0.84, 0.98] : [0.76, 0.98]
          sprayNodes.forEach((t, si) => {
            const p = curve.getPoint(t)
            const cardA = new THREE.Mesh(bambooCardGeo, bambooLeafCardMat)
            cardA.position.set(p.x, p.y + 0.28, p.z)
            cardA.rotation.set(0.18, ang + si * 1.1, grove.leanDir * -0.18)
            cardA.scale.setScalar(0.84 + si * 0.14)
            stalkWrap.add(cardA)

            const cardB = new THREE.Mesh(bambooCardGeo, bambooLeafCardMat)
            cardB.position.set(p.x, p.y + 0.3, p.z)
            cardB.rotation.set(-0.14, ang + si * 1.1 + Math.PI * 0.48, grove.leanDir * 0.12)
            cardB.scale.setScalar(0.8 + si * 0.12)
            stalkWrap.add(cardB)
          })

          groveGroup.add(stalkWrap)
          swayingFoliage.push({
            obj: stalkWrap,
            baseRotZ: 0,
            baseRotX: 0,
            phase: gIdx * 1.1 + i * 0.85,
            amp: 0.032,
            speed: 1.25,
          })
        }
        scene.add(groveGroup)
      })
    } else {
      // Yūrei: gnarled dark shrine pines with painted pine-bough alpha-cards & low drifting mist
      const darkBarkMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x4a374e, roughness: 0.9, metalness: 0.08 })
      )
      const pCardCanvas = document.createElement("canvas")
      pCardCanvas.width = 256
      pCardCanvas.height = 192
      const pcCtx = pCardCanvas.getContext("2d")!
      pcCtx.clearRect(0, 0, 256, 192)
      const pineNeedleCols = ["#241830", "#34203e", "#4d2239", "#3c1f35"]
      for (let i = 0; i < 42; i++) {
        const cx = 36 + ((i * 53) % 184)
        const cy = 62 + ((i * 37) % 88) - Math.abs(cx - 128) * 0.14
        const nCount = 7
        for (let n = 0; n < nCount; n++) {
          const ang = -Math.PI + (n / (nCount - 1)) * Math.PI + (i % 3 - 1) * 0.12
          const len = 18 + (i % 4) * 7
          pcCtx.strokeStyle = pineNeedleCols[(i + n) % pineNeedleCols.length]
          pcCtx.lineWidth = 4.2
          pcCtx.lineCap = "round"
          pcCtx.beginPath()
          pcCtx.moveTo(cx, cy)
          pcCtx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len * 0.72)
          pcCtx.stroke()
        }
      }
      const pineCardTex = new THREE.CanvasTexture(pCardCanvas)
      pineCardTex.colorSpace = THREE.SRGBColorSpace
      disposables.push(pineCardTex)
      const pineCardMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: pineCardTex,
          alphaTest: 0.34,
          side: THREE.DoubleSide,
          roughness: 0.86,
        })
      )
      const pineBoughGeo = trackGeo(new THREE.PlaneGeometry(2.6, 1.8))

      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.05, 0),
        new THREE.Vector3(0.14, 1.0, 0.06),
        new THREE.Vector3(-0.12, 2.05, -0.08),
        new THREE.Vector3(0.1, 3.15, 0.05),
      ])
      const trunkGeo = trackGeo(new THREE.TubeGeometry(trunkCurve, 9, 0.17, 6, false))
      const limbGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.095, 1.85, 5))

      treePositions.forEach((tp, idx) => {
        const tree = new THREE.Group()
        tree.position.set(tp.x, -0.45, tp.z)
        tree.rotation.y = tp.rotY
        tree.scale.setScalar(tp.scale)

        const trunk = new THREE.Mesh(trunkGeo, darkBarkMat)
        trunk.castShadow = config.shadows
        trunk.receiveShadow = true
        tree.add(trunk)

        // Sharp dead limbs jutting out for dramatic dark-anime silhouette
        const limbA = new THREE.Mesh(limbGeo, darkBarkMat)
        limbA.position.set(-0.72, 2.38, 0.18)
        limbA.rotation.set(0.15, 0.1, 0.92)
        limbA.castShadow = config.shadows
        tree.add(limbA)

        const limbB = new THREE.Mesh(limbGeo, darkBarkMat)
        limbB.position.set(0.68, 2.72, -0.15)
        limbB.rotation.set(-0.12, -0.1, -0.84)
        limbB.castShadow = config.shadows
        tree.add(limbB)

        const limbC = new THREE.Mesh(limbGeo, darkBarkMat)
        limbC.position.set(0.15, 3.55, 0.28)
        limbC.scale.set(0.75, 0.65, 0.75)
        limbC.rotation.set(0.55, 0.2, 0.28)
        tree.add(limbC)

        const foliage = new THREE.Group()
        ;[
          { x: -0.25, y: 2.85, z: 0.0, ry: 0.2, s: 1.08 },
          { x: -0.25, y: 2.88, z: 0.0, ry: 1.75, s: 1.05 },
          { x: 0.25, y: 3.45, z: -0.12, ry: 0.9, s: 0.92 },
          { x: 0.25, y: 3.48, z: -0.12, ry: 2.45, s: 0.88 },
          { x: 0.02, y: 4.02, z: 0.08, ry: -0.5, s: 0.74 },
        ].forEach((tr) => {
          const bCard = new THREE.Mesh(pineBoughGeo, pineCardMat)
          bCard.position.set(tr.x, tr.y, tr.z)
          bCard.rotation.set(-0.22, tr.ry, 0)
          bCard.scale.setScalar(tr.s)
          bCard.castShadow = config.shadows
          foliage.add(bCard)
        })
        tree.add(foliage)
        scene.add(tree)

        swayingFoliage.push({
          obj: foliage,
          baseRotZ: 0,
          baseRotX: 0,
          phase: idx * 1.7,
          amp: 0.022,
          speed: 0.9,
        })
      })

      // Sparse jagged dead saplings along outer flanks
      const saplingCoords = [
        { x: -7.15, z: -1.45, ry: 0.6, s: 0.85 },
        { x: 7.2, z: -1.35, ry: -0.8, s: 0.88 },
      ]
      saplingCoords.forEach((sc, idx) => {
        const sapling = new THREE.Group()
        sapling.position.set(sc.x, -0.45, sc.z)
        sapling.rotation.y = sc.ry
        sapling.scale.setScalar(sc.s)

        const main = new THREE.Mesh(trunkGeo, darkBarkMat)
        main.scale.set(0.58, 0.82, 0.58)
        main.position.y = 1.3
        main.rotation.z = idx === 0 ? 0.14 : -0.16
        sapling.add(main)

        const twig = new THREE.Mesh(limbGeo, darkBarkMat)
        twig.scale.set(0.6, 0.68, 0.6)
        twig.position.set(idx === 0 ? 0.45 : -0.45, 2.05, 0.1)
        twig.rotation.z = idx === 0 ? -0.78 : 0.78
        sapling.add(twig)
        scene.add(sapling)
      })

      // Procedural low ground mist texture around dark tree bases (zero network cost)
      const mistCanvas = document.createElement("canvas")
      mistCanvas.width = 128
      mistCanvas.height = 128
      const mCtx = mistCanvas.getContext("2d")!
      const mGrad = mCtx.createRadialGradient(64, 64, 6, 64, 64, 62)
      mGrad.addColorStop(0, "rgba(180, 120, 145, 0.45)")
      mGrad.addColorStop(0.5, "rgba(110, 50, 75, 0.22)")
      mGrad.addColorStop(1, "rgba(40, 12, 22, 0)")
      mCtx.fillStyle = mGrad
      mCtx.fillRect(0, 0, 128, 128)
      const mistTex = new THREE.CanvasTexture(mistCanvas)
      disposables.push(mistTex)

      const mistGeo = trackGeo(new THREE.PlaneGeometry(5.6, 5.6))
      const mistSpots = config.shadows
        ? [
            { x: -5.8, z: -2.6, op: 0.34 },
            { x: 5.8, z: -2.5, op: 0.34 },
            { x: -4.2, z: -5.9, op: 0.28 },
            { x: 4.3, z: -5.8, op: 0.28 },
          ]
        : [
            { x: -5.8, z: -2.6, op: 0.32 },
            { x: 5.8, z: -2.5, op: 0.32 },
          ]
      mistSpots.forEach((ms, i) => {
        const mMat = trackMat(
          new THREE.MeshBasicMaterial({
            map: mistTex,
            transparent: true,
            opacity: ms.op,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        )
        const mistPlane = new THREE.Mesh(mistGeo, mMat)
        mistPlane.rotation.x = -Math.PI / 2
        mistPlane.position.set(ms.x, -0.34, ms.z)
        scene.add(mistPlane)
        driftingMist.push({
          obj: mistPlane,
          baseX: ms.x,
          baseZ: ms.z,
          baseOpacity: ms.op,
          phase: i * 1.5,
        })
      })
    }

    // ── Tahap A: 360° Mid-Ground Instanced Forest, Shrubs & Wildflowers (Sakura / Higanbana) ──
    const seededRand = (seed: number) => {
      const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
      return s - Math.floor(s)
    }
    const isReservedCorridor = (x: number, z: number) => {
      // Keep main front camera view to Torii wide open
      if (Math.abs(x) < 4.4 && z > 4.2 && z < 21.0) return true
      // Keep direct sightline to golden sun / blood moon & rear distant Torii cleanly framed
      if (Math.abs(x) < 5.2 && z < -8.0) return true
      // Reserve front-right Sandō path, Chōzubachi clearing & secondary mini Torii!
      if (x > 0.6 && x < 10.6 && z > 6.8 && z < 13.0) return true
      if (Math.hypot(x - 8.2, z - 9.8) < 3.6) return true
      // Reserve the two outer reflective mini-ponds (Tahap C)
      if (Math.hypot(x + 8.9, z - 6.2) < 3.55) return true
      if (Math.hypot(x - 9.8, z - 3.2) < 3.35) return true
      return false
    }

    const forestTreeCoords: Array<{ x: number; z: number; scale: number; rotY: number }> = []
    const treeTargetCount = config.shadows ? 28 : 18
    for (let i = 0; i < 140 && forestTreeCoords.length < treeTargetCount; i++) {
      const ang = (i / 48) * Math.PI * 2 + seededRand(i * 3 + 1) * 0.45
      const rad = 10.6 + seededRand(i * 7 + 5) * 12.2
      const tx = Math.cos(ang) * rad
      const tz = Math.sin(ang) * rad
      if (isReservedCorridor(tx, tz)) continue
      // Avoid crowding existing inner trees or other placed forest trees
      if (forestTreeCoords.some((c) => Math.hypot(c.x - tx, c.z - tz) < 2.8)) continue
      forestTreeCoords.push({
        x: tx,
        z: tz,
        scale: 0.78 + seededRand(i * 11 + 2) * 0.58,
        rotY: seededRand(i * 13 + 4) * Math.PI * 2,
      })
    }

    const instDummy = new THREE.Object3D()
    const instColor = new THREE.Color()

    if (forestTreeCoords.length > 0) {
      if (!isDark && sakuraCardTex && bambooSprayTex) {
        // Hanami Outer Forest: Instanced curved trunks + painterly sakura blossom cards + leafy bamboo!
        const fTrunkCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.12, 1.3, 0.06),
          new THREE.Vector3(-0.08, 2.55, -0.05),
          new THREE.Vector3(0.06, 3.35, 0.02),
        ])
        const fTrunkGeo = trackGeo(new THREE.TubeGeometry(fTrunkCurve, 6, 0.17, 6, false))
        const fTrunkMat = trackMat(
          new THREE.MeshStandardMaterial({ color: 0x563c33, roughness: 0.94, metalness: 0.02 })
        )
        const fTrunkInst = new THREE.InstancedMesh(fTrunkGeo, fTrunkMat, forestTreeCoords.length)
        fTrunkInst.castShadow = false
        fTrunkInst.receiveShadow = true

        const fCardGeo = trackGeo(new THREE.PlaneGeometry(3.2, 2.75))
        const fCardMat = trackMat(
          new THREE.MeshStandardMaterial({
            map: sakuraCardTex,
            alphaTest: 0.36,
            side: THREE.DoubleSide,
            roughness: 0.78,
            metalness: 0.0,
          })
        )
        const fCardA = new THREE.InstancedMesh(fCardGeo, fCardMat, forestTreeCoords.length)
        const fCardB = new THREE.InstancedMesh(fCardGeo, fCardMat, forestTreeCoords.length)
        const fCardTop = new THREE.InstancedMesh(fCardGeo, fCardMat, forestTreeCoords.length)
        const sakuraPalette = [0xffffff, 0xffedf3, 0xfbd7e3, 0xffe6ee]

        forestTreeCoords.forEach((tc, idx) => {
          instDummy.position.set(tc.x, -0.45, tc.z)
          instDummy.rotation.set(0, tc.rotY, (seededRand(idx * 5) - 0.5) * 0.12)
          instDummy.scale.setScalar(tc.scale)
          instDummy.updateMatrix()
          fTrunkInst.setMatrixAt(idx, instDummy.matrix)

          // Crossed upright card A
          instDummy.position.set(tc.x, -0.45 + 3.45 * tc.scale, tc.z)
          instDummy.rotation.set(-0.2, tc.rotY, 0)
          instDummy.scale.setScalar(tc.scale * 1.15)
          instDummy.updateMatrix()
          fCardA.setMatrixAt(idx, instDummy.matrix)
          instColor.setHex(sakuraPalette[idx % sakuraPalette.length])
          fCardA.setColorAt(idx, instColor)

          // Crossed upright card B (90° offset for lush 360° volume)
          instDummy.position.set(tc.x, -0.45 + 3.5 * tc.scale, tc.z)
          instDummy.rotation.set(-0.18, tc.rotY + Math.PI * 0.5, 0)
          instDummy.scale.setScalar(tc.scale * 1.1)
          instDummy.updateMatrix()
          fCardB.setMatrixAt(idx, instDummy.matrix)
          instColor.setHex(sakuraPalette[(idx + 1) % sakuraPalette.length])
          fCardB.setColorAt(idx, instColor)

          // Tilted crown cap card
          instDummy.position.set(tc.x, -0.45 + 4.05 * tc.scale, tc.z)
          instDummy.rotation.set(-1.12, tc.rotY + 0.65, 0)
          instDummy.scale.setScalar(tc.scale * 1.02)
          instDummy.updateMatrix()
          fCardTop.setMatrixAt(idx, instDummy.matrix)
          instColor.setHex(sakuraPalette[(idx + 2) % sakuraPalette.length])
          fCardTop.setColorAt(idx, instColor)
        })
        fTrunkInst.instanceMatrix.needsUpdate = true
        fCardA.instanceMatrix.needsUpdate = true
        fCardB.instanceMatrix.needsUpdate = true
        fCardTop.instanceMatrix.needsUpdate = true
        if (fCardA.instanceColor) fCardA.instanceColor.needsUpdate = true
        if (fCardB.instanceColor) fCardB.instanceColor.needsUpdate = true
        if (fCardTop.instanceColor) fCardTop.instanceColor.needsUpdate = true
        scene.add(fTrunkInst, fCardA, fCardB, fCardTop)

        // Outer bamboo clusters along left/right flanks with feathery leaf sprays (3 draw calls total!)
        const extraBambooCount = config.shadows ? 42 : 24
        const bCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.06, 0.45, 0.02),
          new THREE.Vector3(0.14, 1.0, 0.04),
        ])
        const bGeo = trackGeo(new THREE.TubeGeometry(bCurve, 5, 0.055, 5, false))
        const bMat = trackMat(
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.02 })
        )
        const bInst = new THREE.InstancedMesh(bGeo, bMat, extraBambooCount)
        const bLeafGeo = trackGeo(new THREE.PlaneGeometry(1.75, 1.55))
        const bLeafMat = trackMat(
          new THREE.MeshStandardMaterial({
            map: bambooSprayTex,
            alphaTest: 0.34,
            side: THREE.DoubleSide,
            roughness: 0.74,
          })
        )
        const bLeafA = new THREE.InstancedMesh(bLeafGeo, bLeafMat, extraBambooCount)
        const bLeafB = new THREE.InstancedMesh(bLeafGeo, bLeafMat, extraBambooCount)
        const bambooShades = [0x58824e, 0x6b9459, 0x4c7344]
        let placedB = 0
        for (let i = 0; i < 120 && placedB < extraBambooCount; i++) {
          const side = i % 2 === 0 ? -1 : 1
          const bx = side * (9.2 + seededRand(i * 17 + 3) * 10.5)
          const bz = -11.5 + seededRand(i * 19 + 9) * 20.5
          if (isReservedCorridor(bx, bz)) continue
          const bh = 3.2 + seededRand(i * 23 + 1) * 2.8
          const rotY = seededRand(i * 4) * Math.PI * 2
          instDummy.position.set(bx, -0.45, bz)
          instDummy.rotation.set(0, rotY, 0)
          instDummy.scale.set(1, bh, 1)
          instDummy.updateMatrix()
          bInst.setMatrixAt(placedB, instDummy.matrix)
          instColor.setHex(bambooShades[placedB % bambooShades.length])
          bInst.setColorAt(placedB, instColor)

          const tipX = bx + Math.cos(rotY) * 0.14
          const tipZ = bz - Math.sin(rotY) * 0.14
          const tipY = -0.45 + bh * 0.92
          instDummy.position.set(tipX, tipY, tipZ)
          instDummy.rotation.set(0.15, rotY, 0)
          instDummy.scale.setScalar(0.95 + seededRand(i * 29) * 0.35)
          instDummy.updateMatrix()
          bLeafA.setMatrixAt(placedB, instDummy.matrix)

          instDummy.position.set(tipX, tipY - 0.55, tipZ)
          instDummy.rotation.set(-0.12, rotY + Math.PI * 0.5, 0)
          instDummy.scale.setScalar(0.85 + seededRand(i * 31) * 0.3)
          instDummy.updateMatrix()
          bLeafB.setMatrixAt(placedB, instDummy.matrix)
          placedB++
        }
        bInst.count = placedB
        bLeafA.count = placedB
        bLeafB.count = placedB
        bInst.instanceMatrix.needsUpdate = true
        bLeafA.instanceMatrix.needsUpdate = true
        bLeafB.instanceMatrix.needsUpdate = true
        if (bInst.instanceColor) bInst.instanceColor.needsUpdate = true
        scene.add(bInst, bLeafA, bLeafB)
      } else {
        // Yūrei Outer Forest: Instanced dark pine silhouettes using painted pine-needle alpha-cards
        const oPineCanvas = document.createElement("canvas")
        oPineCanvas.width = 256
        oPineCanvas.height = 192
        const opCtx = oPineCanvas.getContext("2d")!
        opCtx.clearRect(0, 0, 256, 192)
        const opCols = ["#241830", "#3a1f36", "#4f2238", "#2d1d3c"]
        for (let i = 0; i < 42; i++) {
          const cx = 36 + ((i * 53) % 184)
          const cy = 62 + ((i * 37) % 88) - Math.abs(cx - 128) * 0.14
          for (let n = 0; n < 7; n++) {
            const ang = -Math.PI + (n / 6) * Math.PI + (i % 3 - 1) * 0.12
            const len = 18 + (i % 4) * 7
            opCtx.strokeStyle = opCols[(i + n) % opCols.length]
            opCtx.lineWidth = 4.2
            opCtx.lineCap = "round"
            opCtx.beginPath()
            opCtx.moveTo(cx, cy)
            opCtx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len * 0.72)
            opCtx.stroke()
          }
        }
        const oPineTex = new THREE.CanvasTexture(oPineCanvas)
        oPineTex.colorSpace = THREE.SRGBColorSpace
        disposables.push(oPineTex)

        const fTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.24, 3.4, 6))
        const fTrunkMat = trackMat(
          new THREE.MeshStandardMaterial({ color: 0x3b2c42, roughness: 0.92, metalness: 0.05 })
        )
        const fTrunkInst = new THREE.InstancedMesh(fTrunkGeo, fTrunkMat, forestTreeCoords.length)

        const fPineCardGeo = trackGeo(new THREE.PlaneGeometry(3.2, 2.2))
        const fPineCardMat = trackMat(
          new THREE.MeshStandardMaterial({
            map: oPineTex,
            alphaTest: 0.34,
            side: THREE.DoubleSide,
            roughness: 0.86,
          })
        )
        const fPineA = new THREE.InstancedMesh(fPineCardGeo, fPineCardMat, forestTreeCoords.length)
        const fPineB = new THREE.InstancedMesh(fPineCardGeo, fPineCardMat, forestTreeCoords.length)
        const fPineTop = new THREE.InstancedMesh(fPineCardGeo, fPineCardMat, forestTreeCoords.length)
        const pineTints = [0xffffff, 0xe8d0f0, 0xf2c6d4, 0xd8c8e8]

        forestTreeCoords.forEach((tc, idx) => {
          instDummy.position.set(tc.x, -0.45 + 1.65 * tc.scale, tc.z)
          instDummy.rotation.set(0, tc.rotY, (seededRand(idx * 9) - 0.5) * 0.14)
          instDummy.scale.set(tc.scale, tc.scale * 1.05, tc.scale)
          instDummy.updateMatrix()
          fTrunkInst.setMatrixAt(idx, instDummy.matrix)

          instDummy.position.set(tc.x, -0.45 + 2.95 * tc.scale, tc.z)
          instDummy.rotation.set(-0.2, tc.rotY, 0)
          instDummy.scale.setScalar(tc.scale * 1.12)
          instDummy.updateMatrix()
          fPineA.setMatrixAt(idx, instDummy.matrix)
          instColor.setHex(pineTints[idx % pineTints.length])
          fPineA.setColorAt(idx, instColor)

          instDummy.position.set(tc.x, -0.45 + 3.05 * tc.scale, tc.z)
          instDummy.rotation.set(-0.18, tc.rotY + Math.PI * 0.5, 0)
          instDummy.scale.setScalar(tc.scale * 1.08)
          instDummy.updateMatrix()
          fPineB.setMatrixAt(idx, instDummy.matrix)
          instColor.setHex(pineTints[(idx + 1) % pineTints.length])
          fPineB.setColorAt(idx, instColor)

          instDummy.position.set(tc.x, -0.45 + 3.95 * tc.scale, tc.z)
          instDummy.rotation.set(-0.24, tc.rotY + 0.65, 0)
          instDummy.scale.setScalar(tc.scale * 0.78)
          instDummy.updateMatrix()
          fPineTop.setMatrixAt(idx, instDummy.matrix)
          instColor.setHex(pineTints[(idx + 2) % pineTints.length])
          fPineTop.setColorAt(idx, instColor)
        })
        fTrunkInst.instanceMatrix.needsUpdate = true
        fPineA.instanceMatrix.needsUpdate = true
        fPineB.instanceMatrix.needsUpdate = true
        fPineTop.instanceMatrix.needsUpdate = true
        if (fPineA.instanceColor) fPineA.instanceColor.needsUpdate = true
        if (fPineB.instanceColor) fPineB.instanceColor.needsUpdate = true
        if (fPineTop.instanceColor) fPineTop.instanceColor.needsUpdate = true
        scene.add(fTrunkInst, fPineA, fPineB, fPineTop)
      }
    }

    // ── Painterly Alpha-Card Shrubs, Azaleas, Grass Blades & Wildflowers / Higanbana ──
    // 1) Painted Shrub / Azalea Bush Card Texture (replaces blocky dodecahedron bushes)
    const shCanvas = document.createElement("canvas")
    shCanvas.width = 256
    shCanvas.height = 192
    const shCtx = shCanvas.getContext("2d")!
    shCtx.clearRect(0, 0, 256, 192)
    const leafColors = isDark
      ? ["#201a2e", "#2d213a", "#3d2238", "#4f2640"]
      : ["#3f6632", "#568244", "#709f56", "#8db96c"]
    // Base leafy rounded clusters
    for (let i = 0; i < 48; i++) {
      const lx = 34 + ((i * 59) % 188)
      const normX = (lx - 128) / 96
      const maxH = 112 * Math.max(0.25, 1 - normX * normX * 0.82)
      const ly = 180 - seededRand(i * 19 + 3) * maxH
      const lr = 16 + (i % 4) * 5.5
      shCtx.fillStyle = ly < 118 ? leafColors[3] : ly < 145 ? leafColors[2] : leafColors[i % 2]
      shCtx.beginPath()
      shCtx.ellipse(lx, ly, lr * 1.15, lr * 0.85, (i % 5 - 2) * 0.25, 0, Math.PI * 2)
      shCtx.fill()
    }
    const shrubCardTex = new THREE.CanvasTexture(shCanvas)
    shrubCardTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(shrubCardTex)

    const shrubCount = config.shadows ? 36 : 24
    const shrubGeo = trackGeo(new THREE.PlaneGeometry(1.65, 1.15))
    const shrubMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: shrubCardTex,
        alphaTest: 0.36,
        side: THREE.DoubleSide,
        roughness: 0.82,
      })
    )
    const shrubCardA = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubCount)
    const shrubCardB = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubCount)
    const shrubTints = isDark
      ? [0xffffff, 0xe2cce8, 0xf0cad8]
      : [0xffffff, 0xf4ffe8, 0xeef6de, 0xffd0de]
    let placedShrubs = 0
    for (let i = 0; i < 140 && placedShrubs < shrubCount; i++) {
      const ang = (i / 36) * Math.PI * 2 + seededRand(i * 29) * 0.35
      const rad = 7.9 + seededRand(i * 31 + 2) * 11.2
      const sx = Math.cos(ang) * rad
      const sz = Math.sin(ang) * rad
      if (isReservedCorridor(sx, sz)) continue
      const sc = 0.68 + seededRand(i * 37) * 0.65
      const ry = seededRand(i * 41) * Math.PI
      const tint = !isDark && seededRand(i * 43) < 0.24 ? shrubTints[3] : shrubTints[placedShrubs % 3]

      instDummy.position.set(sx, -0.45 + 0.42 * sc, sz)
      instDummy.rotation.set(0, ry, 0)
      instDummy.scale.setScalar(sc)
      instDummy.updateMatrix()
      shrubCardA.setMatrixAt(placedShrubs, instDummy.matrix)
      instColor.setHex(tint)
      shrubCardA.setColorAt(placedShrubs, instColor)

      instDummy.rotation.set(0, ry + Math.PI * 0.5, 0)
      instDummy.updateMatrix()
      shrubCardB.setMatrixAt(placedShrubs, instDummy.matrix)
      shrubCardB.setColorAt(placedShrubs, instColor)
      placedShrubs++
    }
    shrubCardA.count = placedShrubs
    shrubCardB.count = placedShrubs
    shrubCardA.instanceMatrix.needsUpdate = true
    shrubCardB.instanceMatrix.needsUpdate = true
    if (shrubCardA.instanceColor) shrubCardA.instanceColor.needsUpdate = true
    if (shrubCardB.instanceColor) shrubCardB.instanceColor.needsUpdate = true
    scene.add(shrubCardA, shrubCardB)

    // 2) Painted Curved Grass Blade Fan Texture (replaces sharp triangle cones)
    const grCanvas = document.createElement("canvas")
    grCanvas.width = 128
    grCanvas.height = 128
    const grCtx = grCanvas.getContext("2d")!
    grCtx.clearRect(0, 0, 128, 128)
    const bladeCols = isDark
      ? ["#262235", "#362c47", "#48344c"]
      : ["#4d783c", "#6c9954", "#8db568"]
    for (let i = 0; i < 11; i++) {
      const baseX = 28 + (i / 10) * 72
      const lean = (i - 5) * 6.5
      const topY = 22 + Math.abs(i - 5) * 7 + (i % 2) * 10
      grCtx.fillStyle = bladeCols[i % bladeCols.length]
      grCtx.beginPath()
      grCtx.moveTo(baseX - 4, 126)
      grCtx.quadraticCurveTo(baseX + lean * 0.35, 76, baseX + lean, topY)
      grCtx.quadraticCurveTo(baseX + lean * 0.45 + 3, 82, baseX + 4, 126)
      grCtx.closePath()
      grCtx.fill()
    }
    const grassCardTex = new THREE.CanvasTexture(grCanvas)
    grassCardTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(grassCardTex)

    const tuftCount = config.shadows ? 86 : 48
    const tuftGeo = trackGeo(new THREE.PlaneGeometry(0.68, 0.56))
    const tuftMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: grassCardTex,
        alphaTest: 0.34,
        side: THREE.DoubleSide,
        roughness: 0.85,
      })
    )
    const tuftA = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount)
    const tuftB = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount)
    let placedTufts = 0
    for (let i = 0; i < 200 && placedTufts < tuftCount; i++) {
      const ang = seededRand(i * 47 + 3) * Math.PI * 2
      const rad = 6.9 + seededRand(i * 53 + 7) * 14.5
      const gx = Math.cos(ang) * rad
      const gz = Math.sin(ang) * rad
      if (isReservedCorridor(gx, gz)) continue
      const gs = 0.72 + seededRand(i * 59) * 0.65
      const ry = seededRand(i * 61) * Math.PI
      instDummy.position.set(gx, -0.45 + 0.24 * gs, gz)
      instDummy.rotation.set(0, ry, 0)
      instDummy.scale.setScalar(gs)
      instDummy.updateMatrix()
      tuftA.setMatrixAt(placedTufts, instDummy.matrix)
      instDummy.rotation.set(0, ry + Math.PI * 0.5, 0)
      instDummy.updateMatrix()
      tuftB.setMatrixAt(placedTufts, instDummy.matrix)
      placedTufts++
    }
    tuftA.count = placedTufts
    tuftB.count = placedTufts
    tuftA.instanceMatrix.needsUpdate = true
    tuftB.instanceMatrix.needsUpdate = true
    scene.add(tuftA, tuftB)

    // 3) Painterly Wildflower Sprays (Hanami) / Iconic Red Spider-Lilies Higanbana (Yūrei)
    const flCanvas = document.createElement("canvas")
    flCanvas.width = 128
    flCanvas.height = 160
    const flCtx = flCanvas.getContext("2d")!
    flCtx.clearRect(0, 0, 128, 160)
    if (isDark) {
      // Iconic Tokyo Ghoul Higanbana (curved crimson petals + delicate arching stamens!)
      flCtx.strokeStyle = "#26232e"
      flCtx.lineWidth = 4
      flCtx.beginPath()
      flCtx.moveTo(64, 158)
      flCtx.quadraticCurveTo(60, 108, 64, 66)
      flCtx.stroke()
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2
        const tipX = 64 + Math.cos(ang) * 44
        const tipY = 62 + Math.sin(ang) * 28 - 10
        flCtx.strokeStyle = i % 2 === 0 ? "#ff3848" : "#d91e36"
        flCtx.lineWidth = 4.2
        flCtx.lineCap = "round"
        flCtx.beginPath()
        flCtx.moveTo(64, 64)
        flCtx.quadraticCurveTo(64 + Math.cos(ang) * 26, 34, tipX, tipY + 18)
        flCtx.stroke()
        // Delicate filament stamen curling further outward
        flCtx.strokeStyle = "#ff858c"
        flCtx.lineWidth = 1.6
        flCtx.beginPath()
        flCtx.moveTo(64, 62)
        flCtx.quadraticCurveTo(64 + Math.cos(ang) * 38, 18, 64 + Math.cos(ang) * 52, tipY + 6)
        flCtx.stroke()
      }
      flCtx.fillStyle = "#ff7580"
      flCtx.beginPath()
      flCtx.arc(64, 62, 6, 0, Math.PI * 2)
      flCtx.fill()
    } else {
      // Delicate Hanami meadow wildflowers on slender curved stems
      const stems: Array<[number, number, number, string]> = [
        [34, 88, 13, "#fff6f8"],
        [54, 66, 15, "#f9bfd1"],
        [74, 58, 14, "#fff2cc"],
        [94, 82, 13, "#f7a8c2"],
        [64, 96, 12, "#fff8fa"],
      ]
      stems.forEach(([fx, fy, r, col]) => {
        flCtx.strokeStyle = "#4d783c"
        flCtx.lineWidth = 2.6
        flCtx.beginPath()
        flCtx.moveTo(64, 156)
        flCtx.quadraticCurveTo((64 + fx) * 0.5, (156 + fy) * 0.5, fx, fy)
        flCtx.stroke()
        flCtx.fillStyle = col
        for (let p = 0; p < 5; p++) {
          flCtx.save()
          flCtx.translate(fx, fy)
          flCtx.rotate((p * Math.PI * 2) / 5)
          flCtx.beginPath()
          flCtx.ellipse(0, -r * 0.52, r * 0.36, r * 0.52, 0, 0, Math.PI * 2)
          flCtx.fill()
          flCtx.restore()
        }
        flCtx.fillStyle = "#e688a6"
        flCtx.beginPath()
        flCtx.arc(fx, fy, r * 0.24, 0, Math.PI * 2)
        flCtx.fill()
      })
    }
    const flowerCardTex = new THREE.CanvasTexture(flCanvas)
    flowerCardTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(flowerCardTex)

    const flowerCount = config.shadows ? 64 : 36
    const flowerGeo = trackGeo(new THREE.PlaneGeometry(isDark ? 0.62 : 0.72, isDark ? 0.78 : 0.72))
    const flowerMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: flowerCardTex,
        alphaTest: 0.32,
        side: THREE.DoubleSide,
        emissive: isDark ? 0xdc2626 : 0x3b1220,
        emissiveIntensity: isDark ? 0.85 : 0.06,
        roughness: 0.72,
      })
    )
    const flowerA = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount)
    const flowerB = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount)
    let placedFlowers = 0
    for (let i = 0; i < 180 && placedFlowers < flowerCount; i++) {
      const ang = seededRand(i * 71 + 11) * Math.PI * 2
      const rad = 6.75 + seededRand(i * 73 + 5) * 12.8
      const fx = Math.cos(ang) * rad
      const fz = Math.sin(ang) * rad
      if (isReservedCorridor(fx, fz)) continue
      const fs = 0.78 + seededRand(i * 79) * 0.55
      const ry = seededRand(i * 83) * Math.PI
      instDummy.position.set(fx, -0.45 + (isDark ? 0.36 : 0.32) * fs, fz)
      instDummy.rotation.set(0, ry, 0)
      instDummy.scale.setScalar(fs)
      instDummy.updateMatrix()
      flowerA.setMatrixAt(placedFlowers, instDummy.matrix)
      instDummy.rotation.set(0, ry + Math.PI * 0.5, 0)
      instDummy.updateMatrix()
      flowerB.setMatrixAt(placedFlowers, instDummy.matrix)
      placedFlowers++
    }
    flowerA.count = placedFlowers
    flowerB.count = placedFlowers
    flowerA.instanceMatrix.needsUpdate = true
    flowerB.instanceMatrix.needsUpdate = true
    scene.add(flowerA, flowerB)

    // Shared painterly Kumiko wood-lattice washi paper texture (1 panel for box lanterns, ×6 wrap for hex lanterns)
    const buildKumikoWashiTex = (repeatX: number) => {
      const kc = document.createElement("canvas")
      kc.width = 128
      kc.height = 128
      const kCtx = kc.getContext("2d")!
      const kg = kCtx.createRadialGradient(64, 64, 8, 64, 64, 82)
      if (isDark) {
        kg.addColorStop(0.0, "#ffd2c2")
        kg.addColorStop(0.45, "#f05048")
        kg.addColorStop(0.88, "#9c1d28")
        kg.addColorStop(1.0, "#5c1118")
      } else {
        kg.addColorStop(0.0, "#fffdf0")
        kg.addColorStop(0.48, "#ffe39c")
        kg.addColorStop(0.88, "#e6a850")
        kg.addColorStop(1.0, "#b87a32")
      }
      kCtx.fillStyle = kg
      kCtx.fillRect(0, 0, 128, 128)

      // Subtle paper fiber flecks
      for (let i = 0; i < 40; i++) {
        const fx = (i * 53 + 11) % 128
        const fy = (i * 79 + 7) % 128
        kCtx.fillStyle = isDark ? "rgba(80,14,22,0.14)" : "rgba(168,120,62,0.12)"
        kCtx.fillRect(fx, fy, 4 + (i % 3) * 2, 1.4)
      }

      // Crisp Kumiko timber frame & lattice bars
      const frameCol = isDark ? "#23141c" : "#4a3224"
      kCtx.strokeStyle = frameCol
      kCtx.lineWidth = 10
      kCtx.strokeRect(5, 5, 118, 118)
      kCtx.lineWidth = 4.5
      // Horizontal rails
      ;[44, 84].forEach((ry) => {
        kCtx.beginPath()
        kCtx.moveTo(6, ry)
        kCtx.lineTo(122, ry)
        kCtx.stroke()
      })
      // Vertical muntins
      ;[44, 84].forEach((rx) => {
        kCtx.beginPath()
        kCtx.moveTo(rx, 6)
        kCtx.lineTo(rx, 122)
        kCtx.stroke()
      })
      // Inner subtle warm diamond highlight accent in center pane
      kCtx.strokeStyle = isDark ? "rgba(42,18,28,0.65)" : "rgba(96,62,40,0.55)"
      kCtx.lineWidth = 2.5
      kCtx.strokeRect(48, 48, 32, 32)

      const tex = new THREE.CanvasTexture(kc)
      tex.colorSpace = THREE.SRGBColorSpace
      if (repeatX > 1) {
        tex.wrapS = THREE.RepeatWrapping
        tex.repeat.set(repeatX, 1)
      }
      disposables.push(tex)
      return tex
    }
    const kumikoBoxTex = buildKumikoWashiTex(1)
    const kumikoHexTex = buildKumikoWashiTex(6)

    // ── Step 3: Interactive Ground Spirit Lanterns (Awakened by Guide Orb or Click!) ──
    const lanternFootGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.36, 0.16, 6))
    const lanternNeckGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.16, 0.24, 6))
    const lanternTrayGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.26, 0.08, 6))
    const lanternCoreGeo = trackGeo(new THREE.CylinderGeometry(0.17, 0.17, 0.34, 6))
    const lanternFrameGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.21, 0.36, 6))
    const lanternRoofGeo = trackGeo(new THREE.ConeGeometry(0.46, 0.24, 6))
    const lanternFinialGeo = trackGeo(new THREE.SphereGeometry(0.055, 8, 8))
    const lanternRingGeo = trackGeo(new THREE.RingGeometry(0.42, 0.62, 24))
    const lanternGlowPoolGeo = trackGeo(new THREE.PlaneGeometry(3.2, 3.2))

    // Shared soft radial glow texture for zero-cost light pools on the ground
    const lGlowCanvas = document.createElement("canvas")
    lGlowCanvas.width = 128
    lGlowCanvas.height = 128
    const lgCtx = lGlowCanvas.getContext("2d")!
    const lgGrad = lgCtx.createRadialGradient(64, 64, 4, 64, 64, 62)
    if (isDark) {
      lgGrad.addColorStop(0, "rgba(255, 92, 68, 0.72)")
      lgGrad.addColorStop(0.4, "rgba(220, 38, 38, 0.32)")
      lgGrad.addColorStop(1, "rgba(127, 29, 29, 0)")
    } else {
      lgGrad.addColorStop(0, "rgba(255, 224, 128, 0.72)")
      lgGrad.addColorStop(0.42, "rgba(245, 178, 56, 0.28)")
      lgGrad.addColorStop(1, "rgba(245, 178, 56, 0)")
    }
    lgCtx.fillStyle = lgGrad
    lgCtx.fillRect(0, 0, 128, 128)
    const lGlowTex = new THREE.CanvasTexture(lGlowCanvas)
    disposables.push(lGlowTex)

    const lanternFrameMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: isDark ? 0xa38fb8 : 0xc2933f,
        wireframe: true,
        transparent: true,
        opacity: 0.65,
      })
    )

    interface ReactiveLantern {
      x: number
      z: number
      lit: boolean
      litAmount: number
      phase: number
      floatGroup: THREE.Group
      coreMat: THREE.MeshStandardMaterial
      ring: THREE.Mesh
      ringMat: THREE.MeshBasicMaterial
      poolMat: THREE.MeshBasicMaterial
      hitMesh: THREE.Mesh
    }

    const reactiveLanternCoords: Array<{ x: number; z: number; ry: number }> = [
      { x: -3.1, z: 6.7, ry: 0.25 },
      { x: 3.1, z: 6.7, ry: -0.25 },
      { x: -5.85, z: 4.15, ry: 0.65 },
      { x: 5.85, z: 4.15, ry: -0.65 },
      { x: -2.35, z: -6.45, ry: 0.15 },
      { x: 2.35, z: -6.45, ry: -0.15 },
    ]
    const reactiveLanterns: ReactiveLantern[] = []
    let awakenedTotal = 0
    let lastLanternSoundAt = 0
    const lanternDormantCol = new THREE.Color(isDark ? 0x624854 : 0x9e8c78)
    const lanternAwakeCol = new THREE.Color(isDark ? 0xffebe6 : 0xffffff)

    reactiveLanternCoords.forEach((lc, idx) => {
      const groundGroup = new THREE.Group()
      groundGroup.position.set(lc.x, -0.45, lc.z)
      groundGroup.rotation.y = lc.ry

      const foot = new THREE.Mesh(lanternFootGeo, stoneMat)
      foot.position.y = 0.08
      foot.castShadow = config.shadows
      foot.receiveShadow = true
      groundGroup.add(foot)

      const neck = new THREE.Mesh(lanternNeckGeo, paleStoneMat)
      neck.position.y = 0.28
      neck.castShadow = config.shadows
      neck.receiveShadow = true
      groundGroup.add(neck)

      const tray = new THREE.Mesh(lanternTrayGeo, stoneMat)
      tray.position.y = 0.42
      tray.receiveShadow = true
      groundGroup.add(tray)

      // Floating upper chamber (rises & bobs gently when awakened by the Guide Orb)
      const floatGroup = new THREE.Group()
      floatGroup.position.y = 0.46

      const coreMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: kumikoHexTex,
          color: isDark ? 0x624854 : 0x9e8c78,
          emissive: isDark ? 0xff786e : 0xffdf96,
          emissiveMap: kumikoHexTex,
          emissiveIntensity: isDark ? 0.24 : 0.16,
          roughness: 0.42,
          metalness: 0.04,
        })
      )
      const core = new THREE.Mesh(lanternCoreGeo, coreMat)
      core.position.y = 0.19
      floatGroup.add(core)

      const frame = new THREE.Mesh(lanternFrameGeo, lanternFrameMat)
      frame.position.y = 0.19
      frame.scale.set(1.02, 1, 1.02)
      floatGroup.add(frame)

      const roof = new THREE.Mesh(lanternRoofGeo, stoneMat)
      roof.position.y = 0.48
      roof.castShadow = config.shadows
      floatGroup.add(roof)

      const finial = new THREE.Mesh(lanternFinialGeo, trimMat)
      finial.position.y = 0.62
      floatGroup.add(finial)

      groundGroup.add(floatGroup)

      // Ground halo ring & soft additive light pool (invisible/subtle while dormant)
      const ringMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: isDark ? 0xff4d4d : 0xffc857,
          transparent: true,
          opacity: 0.08,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
      const ring = new THREE.Mesh(lanternRingGeo, ringMat)
      ring.rotation.x = -Math.PI / 2
      ring.position.y = 0.018
      groundGroup.add(ring)

      const poolMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: lGlowTex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
      const pool = new THREE.Mesh(lanternGlowPoolGeo, poolMat)
      pool.rotation.x = -Math.PI / 2
      pool.position.y = 0.014
      groundGroup.add(pool)

      scene.add(groundGroup)

      reactiveLanterns.push({
        x: lc.x,
        z: lc.z,
        lit: false,
        litAmount: 0,
        phase: idx * 1.05,
        floatGroup,
        coreMat,
        ring,
        ringMat,
        poolMat,
        hitMesh: core,
      })
    })
    const lanternHitMeshes = reactiveLanterns.map((l) => l.hitMesh)

    // ── Step 4: 360° Horizon Sky Dome, Celestial Disc (Sun / Blood Moon) & Mountain Silhouettes ──
    // 4A. Inside-out gradient Sky Dome (fog: false so horizon glow stays luminous)
    const skyCanvas = document.createElement("canvas")
    skyCanvas.width = 256
    skyCanvas.height = 256
    const skyCtx = skyCanvas.getContext("2d")!
    const skyGrad = skyCtx.createLinearGradient(0, 0, 0, 256)
    if (isDark) {
      skyGrad.addColorStop(0.0, "#0b0712")
      skyGrad.addColorStop(0.32, "#140e1f")
      skyGrad.addColorStop(0.5, "#281326")
      skyGrad.addColorStop(0.62, "#461a2c")
      skyGrad.addColorStop(0.75, "#1e1626")
      skyGrad.addColorStop(1.0, "#16101d")
    } else {
      skyGrad.addColorStop(0.0, "#e6d8cc")
      skyGrad.addColorStop(0.28, "#f0e1d2")
      skyGrad.addColorStop(0.48, "#f8e2c4")
      skyGrad.addColorStop(0.6, "#fce9cc")
      skyGrad.addColorStop(0.74, "#f0dfca")
      skyGrad.addColorStop(1.0, "#eadbc4")
    }
    skyCtx.fillStyle = skyGrad
    skyCtx.fillRect(0, 0, 256, 256)

    // Subtle procedural night stars painted into the upper sky dome in Yūrei mode
    if (isDark) {
      for (let i = 0; i < 64; i++) {
        const sx = (i * 97 + 23) % 256
        const sy = (i * 53 + 11) % 112
        const sr = i % 7 === 0 ? 1.5 : 0.9
        const sa = 0.25 + ((i * 37) % 55) / 100
        skyCtx.fillStyle = i % 9 === 0 ? `rgba(255,190,190,${sa})` : `rgba(232,220,255,${sa})`
        skyCtx.beginPath()
        skyCtx.arc(sx, sy, sr, 0, Math.PI * 2)
        skyCtx.fill()
      }
    }

    const skyTex = new THREE.CanvasTexture(skyCanvas)
    skyTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(skyTex)
    const skyDome = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(52, 24, 16)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: skyTex,
          side: THREE.BackSide,
          fog: false,
          depthWrite: false,
        })
      )
    )
    skyDome.renderOrder = -5
    scene.add(skyDome)

    // 4B. Giant Celestial Disc: Warm Golden Sun (Hanami) vs Crimson Blood Moon (Yūrei)
    const orbSkyCanvas = document.createElement("canvas")
    orbSkyCanvas.width = 256
    orbSkyCanvas.height = 256
    const osCtx = orbSkyCanvas.getContext("2d")!
    const osGrad = osCtx.createRadialGradient(128, 128, 18, 128, 128, 124)
    if (isDark) {
      osGrad.addColorStop(0.0, "rgba(255, 86, 86, 0.95)")
      osGrad.addColorStop(0.32, "rgba(220, 38, 38, 0.72)")
      osGrad.addColorStop(0.55, "rgba(185, 28, 28, 0.28)")
      osGrad.addColorStop(1.0, "rgba(127, 29, 29, 0)")
    } else {
      osGrad.addColorStop(0.0, "rgba(255, 250, 224, 0.96)")
      osGrad.addColorStop(0.34, "rgba(255, 212, 132, 0.75)")
      osGrad.addColorStop(0.58, "rgba(244, 174, 132, 0.28)")
      osGrad.addColorStop(1.0, "rgba(244, 174, 132, 0)")
    }
    osCtx.fillStyle = osGrad
    osCtx.fillRect(0, 0, 256, 256)

    // Crisp inner disc
    osCtx.save()
    osCtx.beginPath()
    osCtx.arc(128, 128, 44, 0, Math.PI * 2)
    osCtx.fillStyle = isDark ? "#dc2626" : "#fff4d2"
    osCtx.fill()
    if (isDark) {
      // Subtle stylized anime craters on the Blood Moon
      osCtx.clip()
      osCtx.fillStyle = "rgba(96, 12, 24, 0.42)"
      osCtx.beginPath(); osCtx.arc(110, 114, 14, 0, Math.PI * 2); osCtx.fill()
      osCtx.beginPath(); osCtx.arc(146, 128, 10, 0, Math.PI * 2); osCtx.fill()
      osCtx.beginPath(); osCtx.arc(124, 152, 16, 0, Math.PI * 2); osCtx.fill()
      osCtx.fillStyle = "rgba(255, 168, 158, 0.24)"
      osCtx.beginPath(); osCtx.arc(112, 108, 22, 0, Math.PI * 2); osCtx.fill()
    }
    osCtx.restore()

    const celestialTex = new THREE.CanvasTexture(orbSkyCanvas)
    celestialTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(celestialTex)
    const celestialHalo = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(24, 24)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: celestialTex,
          transparent: true,
          fog: false,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    )
    celestialHalo.position.set(0, 10.4, -43)
    celestialHalo.renderOrder = -4
    scene.add(celestialHalo)

    // 4C. Two 360° Layered Mountain Silhouette Rings (2 draw calls total, zero void on full orbit)
    const buildMountainRingTex = (
      fillStyle: string,
      peaks: number[],
      sharpness: number
    ) => {
      const mc = document.createElement("canvas")
      mc.width = 512
      mc.height = 128
      const mctx = mc.getContext("2d")!
      mctx.clearRect(0, 0, 512, 128)
      mctx.fillStyle = fillStyle
      mctx.beginPath()
      mctx.moveTo(0, 128)
      const count = peaks.length
      for (let x = 0; x <= 512; x += 4) {
        const u = x / 512
        const pos = u * count
        const idx = Math.floor(pos) % count
        const nextIdx = (idx + 1) % count
        const frac = pos - Math.floor(pos)
        // Smooth cosine blend for rolling hills (Hanami) vs sharper ridge blend (Yūrei)
        const blend = sharpness > 1 ? Math.pow(frac, sharpness) / (Math.pow(frac, sharpness) + Math.pow(1 - frac, sharpness)) : 0.5 - 0.5 * Math.cos(frac * Math.PI)
        const h = peaks[idx] * (1 - blend) + peaks[nextIdx] * blend
        const ripple = Math.sin(u * Math.PI * 16) * (isDark ? 3.5 : 2.0)
        mctx.lineTo(x, 128 - h - ripple)
      }
      mctx.lineTo(512, 128)
      mctx.closePath()
      mctx.fill()
      const tex = new THREE.CanvasTexture(mc)
      tex.wrapS = THREE.RepeatWrapping
      tex.repeat.set(2, 1)
      tex.colorSpace = THREE.SRGBColorSpace
      disposables.push(tex)
      return tex
    }

    const farRidgeTex = buildMountainRingTex(
      isDark ? "rgba(62, 24, 42, 0.78)" : "rgba(218, 188, 168, 0.62)",
      isDark ? [58, 96, 46, 82, 108, 54, 76, 42] : [48, 86, 52, 74, 92, 50, 68, 44],
      isDark ? 1.55 : 1
    )
    const nearRidgeTex = buildMountainRingTex(
      isDark ? "rgba(32, 18, 36, 0.96)" : "rgba(186, 152, 134, 0.78)",
      isDark ? [42, 70, 34, 58, 76, 38, 62, 44] : [34, 58, 36, 52, 64, 30, 50, 38],
      isDark ? 1.4 : 1
    )

    const farRing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(39, 39, 13.5, 48, 1, true)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: farRidgeTex,
          transparent: true,
          side: THREE.BackSide,
          fog: false,
          depthWrite: false,
        })
      )
    )
    farRing.position.y = 6.2
    farRing.renderOrder = -3
    scene.add(farRing)

    const nearRing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(28, 28, 8.6, 48, 1, true)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: nearRidgeTex,
          transparent: true,
          side: THREE.BackSide,
          fog: false,
          depthWrite: false,
        })
      )
    )
    nearRing.position.y = 3.7
    nearRing.rotation.y = 0.6
    nearRing.renderOrder = -1
    scene.add(nearRing)

    // 4D. Subtle drifting horizon cloud band
    const cloudCanvas = document.createElement("canvas")
    cloudCanvas.width = 512
    cloudCanvas.height = 96
    const cCtx = cloudCanvas.getContext("2d")!
    for (let i = 0; i < 6; i++) {
      const cx = (i * 88 + 38) % 512
      const cy = 48 + Math.sin(i * 1.9) * 14
      const rx = 56 + (i % 3) * 18
      const cg = cCtx.createRadialGradient(cx, cy, 4, cx, cy, rx)
      if (isDark) {
        cg.addColorStop(0, "rgba(180, 68, 92, 0.24)")
        cg.addColorStop(1, "rgba(120, 36, 62, 0)")
      } else {
        cg.addColorStop(0, "rgba(255, 250, 238, 0.42)")
        cg.addColorStop(1, "rgba(255, 240, 218, 0)")
      }
      cCtx.fillStyle = cg
      cCtx.save()
      cCtx.translate(cx, cy)
      cCtx.scale(1.25, 0.38)
      cCtx.beginPath()
      cCtx.arc(0, 0, rx, 0, Math.PI * 2)
      cCtx.fill()
      cCtx.restore()
    }
    const cloudTex = new THREE.CanvasTexture(cloudCanvas)
    cloudTex.wrapS = THREE.RepeatWrapping
    cloudTex.repeat.set(2, 1)
    cloudTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(cloudTex)
    const cloudRing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(33, 33, 8.5, 40, 1, true)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: cloudTex,
          transparent: true,
          side: THREE.BackSide,
          fog: false,
          depthWrite: false,
        })
      )
    )
    cloudRing.position.y = 9.4
    cloudRing.renderOrder = -2
    scene.add(cloudRing)

    // ── Tahap B: Branching Front-Right Sandō Path & Interactive Chōzubachi Basin (About Me Quest!) ──
    const basinX = 8.2
    const basinZ = 9.8
    const basinFloorY = -0.45

    // Branching stepping stones curving cleanly from the front pavers (0.14, 9.72) to (8.2, 9.8)
    const branchPaverGeo = trackGeo(new THREE.CylinderGeometry(0.6, 0.66, 0.06, 8))
    const branchPathCoords: Array<{ x: number; z: number; sx: number; sz: number; ry: number }> = [
      { x: 1.55, z: 9.95, sx: 1.28, sz: 0.8, ry: 0.2 },
      { x: 2.85, z: 10.18, sx: 1.32, sz: 0.78, ry: 0.08 },
      { x: 4.18, z: 10.22, sx: 1.25, sz: 0.8, ry: -0.05 },
      { x: 5.48, z: 10.1, sx: 1.3, sz: 0.78, ry: -0.14 },
      { x: 6.65, z: 9.96, sx: 1.22, sz: 0.78, ry: -0.08 },
    ]
    branchPathCoords.forEach((p) => {
      const stone = new THREE.Mesh(branchPaverGeo, pathStoneMat)
      stone.position.set(p.x, -0.43, p.z)
      stone.scale.set(p.sx, 1, p.sz)
      stone.rotation.y = p.ry
      stone.receiveShadow = true
      scene.add(stone)
    })

    // Subtle pair of bamboo trail bollards framing the entrance to the Chōzubachi clearing
    const trailPostGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 1.12, 6))
    const trailCollarGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.11, 0.06, 6))
    const trailCapGeo = trackGeo(new THREE.ConeGeometry(0.2, 0.16, 6))
    const trailBulbGeo = trackGeo(new THREE.SphereGeometry(0.11, 12, 12))
    const trailBulbMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xff5a5a : 0xffe49e,
      })
    )
    ;[
      { x: 5.95, z: 9.02 },
      { x: 5.95, z: 11.12 },
    ].forEach((tp) => {
      const post = new THREE.Mesh(trailPostGeo, woodRopeMat)
      post.position.set(tp.x, basinFloorY + 0.56, tp.z)
      post.castShadow = config.shadows
      scene.add(post)

      const collar = new THREE.Mesh(trailCollarGeo, stoneMat)
      collar.position.set(tp.x, basinFloorY + 1.15, tp.z)
      scene.add(collar)

      const bulb = new THREE.Mesh(trailBulbGeo, trailBulbMat)
      bulb.position.set(tp.x, basinFloorY + 1.27, tp.z)
      scene.add(bulb)

      const cap = new THREE.Mesh(trailCapGeo, stoneMat)
      cap.position.set(tp.x, basinFloorY + 1.44, tp.z)
      cap.castShadow = config.shadows
      scene.add(cap)
    })

    // Circular gravel purification clearing apron (top y = -0.42, cleanly above outerFloor -0.45)
    const clearingApron = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.25, 2.45, 0.05, 28)),
      [pedestalSideMat, floorMat, pedestalSideMat]
    )
    clearingApron.position.set(basinX, -0.445, basinZ)
    clearingApron.receiveShadow = true
    scene.add(clearingApron)

    // Subtle glowing guiding beacon ring around the Chōzubachi clearing
    const beaconRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xef4444 : 0x4ea8c4,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    const beaconRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(1.75, 1.9, 32)),
      beaconRingMat
    )
    beaconRing.rotation.x = -Math.PI / 2
    beaconRing.position.set(basinX, -0.415, basinZ)
    scene.add(beaconRing)

    // Stone border accents around the Chōzubachi clearing
    ;[
      { x: 9.75, z: 8.65, sx: 0.72, sy: 0.45, sz: 0.68, ry: 0.4 },
      { x: 9.85, z: 10.95, sx: 0.8, sy: 0.5, sz: 0.7, ry: 1.7 },
      { x: 7.45, z: 11.45, sx: 0.64, sy: 0.42, sz: 0.62, ry: 2.3 },
    ].forEach((b) => {
      const rMesh = new THREE.Mesh(rockGeo, stoneMat)
      rMesh.position.set(b.x, basinFloorY + 0.16, b.z)
      rMesh.scale.set(b.sx, b.sy, b.sz)
      rMesh.rotation.y = b.ry
      rMesh.castShadow = config.shadows
      rMesh.receiveShadow = true
      scene.add(rMesh)
      const mMesh = new THREE.Mesh(mossCapGeo, mossMat)
      mMesh.position.set(b.x, basinFloorY + 0.16 + b.sy * 0.34, b.z)
      mMesh.scale.set(b.sx * 0.9, 0.75, b.sz * 0.85)
      mMesh.rotation.y = b.ry
      scene.add(mMesh)
    })

    // ── Chōzubachi Stone Basin Assembly ──
    const basinGroup = new THREE.Group()
    basinGroup.position.set(basinX, -0.42, basinZ)
    scene.add(basinGroup)

    // Low plinth foot
    const bFoot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.92, 1.05, 0.18, 12)), pathStoneMat)
    bFoot.position.y = 0.09
    bFoot.receiveShadow = true
    basinGroup.add(bFoot)

    // Carved hollowed stone basin — CCW winding (outer wall bottom→top, lip, inner wall top→bottom) so normals face OUT!
    const lathePts = [
      new THREE.Vector2(0.01, 0.18), // bottom center
      new THREE.Vector2(0.76, 0.18), // outer base
      new THREE.Vector2(0.92, 0.56), // outer lower belly
      new THREE.Vector2(0.94, 0.72), // outer upper shoulder
      new THREE.Vector2(0.86, 0.86), // outer carved lip
      new THREE.Vector2(0.62, 0.85), // inner top lip
      new THREE.Vector2(0.56, 0.18), // inner basin floor
      new THREE.Vector2(0.01, 0.18), // close inner center
    ]
    const basinBodyGeo = trackGeo(new THREE.LatheGeometry(lathePts, 24))
    basinBodyGeo.computeVertexNormals()
    const basinBody = new THREE.Mesh(basinBodyGeo, paleStoneMat)
    basinBody.castShadow = config.shadows
    basinBody.receiveShadow = true
    basinGroup.add(basinBody)

    // Decorative gold/violet collar band snug around the stone belly
    const basinBand = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.935, 0.032, 10, 28)),
      trimMat
    )
    basinBand.rotation.x = Math.PI / 2
    basinBand.position.y = 0.62
    basinGroup.add(basinBand)

    // Inner dark mossy basin floor with carved glowing 影 kanji seal revealed as water empties!
    const sealCanvas = document.createElement("canvas")
    sealCanvas.width = 256
    sealCanvas.height = 256
    const sCtx = sealCanvas.getContext("2d")!
    sCtx.fillStyle = isDark ? "#1a1118" : "#3a3832"
    sCtx.beginPath()
    sCtx.arc(128, 128, 124, 0, Math.PI * 2)
    sCtx.fill()
    sCtx.strokeStyle = isDark ? "#ef4444" : "#f4d58d"
    sCtx.lineWidth = 8
    sCtx.beginPath()
    sCtx.arc(128, 128, 98, 0, Math.PI * 2)
    sCtx.stroke()
    sCtx.fillStyle = isDark ? "#ff6b6b" : "#fff1c2"
    sCtx.font = "bold 116px serif"
    sCtx.textAlign = "center"
    sCtx.textBaseline = "middle"
    sCtx.fillText("影", 128, 134)
    const sealTex = new THREE.CanvasTexture(sealCanvas)
    sealTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(sealTex)

    const basinSealMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: sealTex,
        toneMapped: false,
      })
    )
    const basinSeal = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.55, 24)), basinSealMat)
    basinSeal.rotation.x = -Math.PI / 2
    basinSeal.position.y = 0.21
    basinGroup.add(basinSeal)

    // Small glowing seal halo that flares brilliantly when water reaches 0%!
    const sealFlareMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xff4d4d : 0x7ee8fa,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    const sealFlare = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.75, 24)), sealFlareMat)
    sealFlare.rotation.x = -Math.PI / 2
    sealFlare.position.y = 0.24
    basinGroup.add(sealFlare)

    // Shared procedural drifting water caustics texture (Chōzubachi basin + 2 mini-ponds)
    const wCaustCanvas = document.createElement("canvas")
    wCaustCanvas.width = 256
    wCaustCanvas.height = 256
    const wcCtx = wCaustCanvas.getContext("2d")!
    wcCtx.fillStyle = isDark ? "#3d1222" : "#3f93ad"
    wcCtx.fillRect(0, 0, 256, 256)
    // Layered soft organic caustic wave cells & specular highlights
    for (let i = 0; i < 36; i++) {
      const cx = (i * 73 + 17) % 256
      const cy = (i * 109 + 31) % 256
      const rx = 20 + (i % 4) * 10
      const ry = 12 + (i % 3) * 8
      wcCtx.strokeStyle = isDark
        ? i % 3 === 0 ? "rgba(255, 110, 120, 0.34)" : "rgba(180, 38, 62, 0.28)"
        : i % 3 === 0 ? "rgba(220, 252, 255, 0.42)" : "rgba(128, 224, 240, 0.3)"
      wcCtx.lineWidth = i % 2 === 0 ? 2.4 : 1.6
      wcCtx.beginPath()
      wcCtx.ellipse(cx, cy, rx, ry, (i * 0.55) % Math.PI, 0, Math.PI * 2)
      wcCtx.stroke()
    }
    for (let i = 0; i < 28; i++) {
      const sx = (i * 97 + 43) % 256
      const sy = (i * 61 + 19) % 256
      const sr = 2.2 + (i % 3) * 1.4
      wcCtx.fillStyle = isDark ? "rgba(255, 190, 196, 0.26)" : "rgba(240, 255, 255, 0.46)"
      wcCtx.beginPath()
      wcCtx.arc(sx, sy, sr, 0, Math.PI * 2)
      wcCtx.fill()
    }
    const waterCausticsTex = new THREE.CanvasTexture(wCaustCanvas)
    waterCausticsTex.wrapS = THREE.RepeatWrapping
    waterCausticsTex.wrapT = THREE.RepeatWrapping
    waterCausticsTex.repeat.set(1.5, 1.5)
    waterCausticsTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(waterCausticsTex)

    // Animated Water Surface Disc inside the basin (drops smoothly 100% -> 66% -> 33% -> 0%)
    const waterFullY = 0.78
    const waterEmptyY = 0.215
    const waterMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: waterCausticsTex,
        emissive: isDark ? 0xbb2438 : 0x2c89a6,
        emissiveMap: waterCausticsTex,
        emissiveIntensity: isDark ? 0.52 : 0.36,
        roughness: 0.12,
        metalness: 0.32,
        transparent: true,
        opacity: isDark ? 0.86 : 0.8,
      })
    )
    const waterDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.6, 24)), waterMat)
    waterDisc.rotation.x = -Math.PI / 2
    waterDisc.position.y = waterFullY
    basinGroup.add(waterDisc)

    // Expanding ripple ring across the water surface on each scoop
    const waterRippleMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xff8080 : 0xd6f9ff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    const waterRipple = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.1, 0.18, 24)), waterRippleMat)
    waterRipple.rotation.x = -Math.PI / 2
    waterRipple.position.y = waterFullY + 0.015
    waterRipple.visible = false
    basinGroup.add(waterRipple)

    // Small carved stone signpost behind the basin bearing "影 ・ About Me" (sized cleanly with margin)
    const signCanvas = document.createElement("canvas")
    signCanvas.width = 320
    signCanvas.height = 140
    const sgCtx = signCanvas.getContext("2d")!
    sgCtx.fillStyle = isDark ? "#1a111a" : "#2f2722"
    sgCtx.fillRect(0, 0, 320, 140)
    sgCtx.strokeStyle = isDark ? "#c8b8ff" : "#d4a648"
    sgCtx.lineWidth = 6
    sgCtx.strokeRect(10, 10, 300, 120)
    sgCtx.fillStyle = isDark ? "#ffe4e6" : "#fff1c2"
    sgCtx.font = "bold 32px serif"
    sgCtx.textAlign = "center"
    sgCtx.textBaseline = "middle"
    sgCtx.fillText("影 ・ About Me", 160, 52)
    sgCtx.font = "600 18px monospace"
    sgCtx.fillStyle = isDark ? "#f87171" : "#f4d58d"
    sgCtx.fillText("DRAIN BASIN ×3", 160, 96)
    const signTex = new THREE.CanvasTexture(signCanvas)
    signTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(signTex)

    const signPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 1.44, 0.12)), woodRopeMat)
    signPost.position.set(1.16, 0.72, -0.72)
    basinGroup.add(signPost)
    const signBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.34, 0.6, 0.08)),
      trackMat(new THREE.MeshStandardMaterial({ color: isDark ? 0x2a1d28 : 0x5c4338, roughness: 0.85 }))
    )
    signBoard.position.set(1.16, 1.32, -0.68)
    signBoard.rotation.y = -1.28 // faces cleanly down the front-right Sandō path toward approaching walker
    basinGroup.add(signBoard)
    const signFace = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.24, 0.52)),
      trackMat(new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false }))
    )
    signFace.position.set(0, 0, 0.046)
    signBoard.add(signFace)

    // Animated Bamboo Water Ladle (Hishaku) resting across the basin rim
    const ladlePivot = new THREE.Group()
    ladlePivot.position.set(0.68, 0.94, 0.18) // pivot near handle side
    ladlePivot.rotation.set(0, 0.35, 0)
    basinGroup.add(ladlePivot)

    const bambooLadleMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: isDark ? 0x5c4752 : 0xb5955a,
        roughness: 0.7,
        metalness: 0.04,
      })
    )
    const ladleHandle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.025, 0.028, 1.22, 8)),
      bambooLadleMat
    )
    ladleHandle.rotation.z = Math.PI / 2
    ladleHandle.position.set(-0.48, 0, 0)
    ladlePivot.add(ladleHandle)

    const ladleCup = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.095, 0.17, 10)),
      bambooLadleMat
    )
    ladleCup.position.set(-1.02, 0.02, 0)
    ladlePivot.add(ladleCup)

    const ladleWaterBlob = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.088, 10, 8)),
      waterMat
    )
    ladleWaterBlob.position.set(-1.02, 0.075, 0)
    ladleWaterBlob.scale.set(1, 0.45, 1)
    ladleWaterBlob.visible = false
    ladlePivot.add(ladleWaterBlob)

    // Sparkle water droplets arcing out during the pour phase of each scoop
    const dropGeo = trackGeo(new THREE.SphereGeometry(0.04, 6, 6))
    const dropMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xff7070 : 0x9ceeff,
        transparent: true,
        opacity: 0.9,
      })
    )
    interface WaterDrop {
      mesh: THREE.Mesh
      vx: number
      vy: number
      vz: number
      life: number
    }
    const waterDrops: WaterDrop[] = []
    for (let i = 0; i < 8; i++) {
      const dm = new THREE.Mesh(dropGeo, dropMat)
      dm.visible = false
      basinGroup.add(dm)
      waterDrops.push({ mesh: dm, vx: 0, vy: 0, vz: 0, life: 0 })
    }

    // Basin invisible generous click hitbox for super easy interaction
    const basinHitMesh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.1, 1.1, 1.15, 12)),
      trackMat(new THREE.MeshBasicMaterial({ visible: false }))
    )
    basinHitMesh.position.y = 0.62
    basinGroup.add(basinHitMesh)

    // Basin quest animation state
    let scoopsLeft = 3
    let waterCurrentY = waterFullY
    let waterTargetY = waterFullY
    let scoopAnim = -1 // -1 idle, 0..1 active dip/pour cycle
    let dropBurstDone = false
    let rippleAge = 99
    let drainWarpTimer: ReturnType<typeof setTimeout> | null = null
    let drainingFinal = false
    let lastNearBasinState = false

    const triggerScoop = () => {
      if (drainingFinal || scoopAnim >= 0 || scoopsLeft <= 0) return
      // Keep Guide Orb guarding the shrine — only scoop animation runs at the Chōzubachi basin!
      scoopAnim = 0
      dropBurstDone = false
      scoopsLeft -= 1
      setWaterLeft(scoopsLeft)
      waterTargetY =
        scoopsLeft === 0
          ? waterEmptyY
          : waterEmptyY + (waterFullY - waterEmptyY) * (scoopsLeft / 3)
      rippleAge = 0
      waterRipple.visible = true
      waterRipple.position.y = waterCurrentY + 0.015
      playZenSound("water", isDark)
      orbLight.intensity = isDark ? 14 : 9

      if (scoopsLeft === 0) {
        drainingFinal = true
        setBasinDraining(true)
        setOrbHint("Reflection revealed! Entering About Me...")
        // Smooth camera glide right toward the glowing basin before opening About Me
        camTargetGoal.set(basinX, 0.35, basinZ)
        sphericalTarget.theta = -0.35
        sphericalTarget.phi = 1.08
        sphericalTarget.radius = 4.6
        setTimeout(() => playZenSound(isDark ? "gong" : "chime", isDark), 520)
        drainWarpTimer = setTimeout(() => {
          onWarpRef.current("about")
        }, 1450)
      }
    }
    scoopWaterRef.current = triggerScoop

    // ── Tahap C: Secondary Torii Gates, Reflective Mini-Ponds, Chōchin Lanterns & Fireflies/Onibi ──
    const pondRippleRings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = []
    const swayingChochin: Array<{ obj: THREE.Group; phase: number }> = []

    // C1. Helper to build a lightweight secondary Torii gate (shares lacquerMat / trimMat / stoneMat)
    const buildSecondaryTorii = (x: number, y: number, z: number, rotY: number, scale: number) => {
      const g = new THREE.Group()
      g.position.set(x, y, z)
      g.rotation.y = rotY
      g.scale.setScalar(scale)

      const sBaseGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.28, 0.42))
      const sPillarGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.17, 2.85, 10))
      ;[-1.4, 1.4].forEach((px) => {
        const b = new THREE.Mesh(sBaseGeo, stoneMat)
        b.position.set(px, 0.14, 0)
        b.receiveShadow = true
        g.add(b)
        const p = new THREE.Mesh(sPillarGeo, lacquerMat)
        p.position.set(px, 1.64, 0)
        p.castShadow = config.shadows
        g.add(p)
      })
      const n = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.85, 0.18, 0.16)), lacquerMat)
      n.position.set(0, 2.52, 0)
      g.add(n)
      const sh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.18, 0.28)), lacquerMat)
      sh.position.set(0, 3.06, 0)
      g.add(sh)
      const ka = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6, 0.14, 0.36)), trimMat)
      ka.position.set(0, 3.22, 0)
      g.add(ka)
      const st = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.42, 0.14)), stoneMat)
      st.position.set(0, 2.79, 0)
      g.add(st)

      scene.add(g)
    }

    // Mini purification Torii over the branching front-right Sandō path leading to Chōzubachi
    buildSecondaryTorii(4.78, -0.45, 10.12, Math.PI / 2, 0.88)
    // Distant rear Torii framing the golden Sun / Blood Moon horizon vista
    buildSecondaryTorii(0, -0.45, -13.2, 0, 1.28)
    // Extended front avenue Torii visible when orbiting 360° or looking back in Walk mode
    buildSecondaryTorii(0, -0.45, 13.8, 0, 0.96)

    // Extended rear & front stepping pavers leading to the secondary Torii gates
    ;[
      { x: 0.0, z: -7.65, sx: 1.22, sz: 0.78, ry: 0.08 },
      { x: -0.16, z: -9.1, sx: 1.28, sz: 0.78, ry: -0.12 },
      { x: 0.14, z: -10.55, sx: 1.26, sz: 0.8, ry: 0.1 },
      { x: -0.05, z: -12.0, sx: 1.38, sz: 0.82, ry: -0.04 },
      { x: 0.05, z: 11.15, sx: 1.28, sz: 0.8, ry: 0.06 },
      { x: -0.12, z: 12.45, sx: 1.34, sz: 0.82, ry: -0.1 },
    ].forEach((p) => {
      const stone = new THREE.Mesh(branchPaverGeo, pathStoneMat)
      stone.position.set(p.x, -0.43, p.z)
      stone.scale.set(p.sx, 1, p.sz)
      stone.rotation.y = p.ry
      stone.receiveShadow = true
      scene.add(stone)
    })

    // C2. Two shallow reflective mini-ponds flanking the outer meadow (veined lily pads or crimson mirror mist)
    const pondWaterMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: waterCausticsTex,
        emissive: isDark ? 0x8f1a2e : 0x227994,
        emissiveMap: waterCausticsTex,
        emissiveIntensity: isDark ? 0.46 : 0.3,
        roughness: 0.08,
        metalness: 0.58,
        transparent: true,
        opacity: isDark ? 0.9 : 0.84,
      })
    )
    const pondRimMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: graniteTex,
        color: isDark ? 0x44394f : 0x938a7c,
        roughness: 0.9,
      })
    )
    // Veined painted lotus lily-pad texture (Hanami ponds)
    const lpCanvas = document.createElement("canvas")
    lpCanvas.width = 128
    lpCanvas.height = 128
    const lpCtx = lpCanvas.getContext("2d")!
    lpCtx.clearRect(0, 0, 128, 128)
    const lpGrad = lpCtx.createRadialGradient(64, 64, 6, 64, 64, 58)
    lpGrad.addColorStop(0.0, "#6fa65e")
    lpGrad.addColorStop(0.75, "#4d8242")
    lpGrad.addColorStop(1.0, "#3b6633")
    lpCtx.fillStyle = lpGrad
    lpCtx.beginPath()
    lpCtx.moveTo(64, 64)
    lpCtx.arc(64, 64, 56, 0.24, Math.PI * 2 - 0.24)
    lpCtx.closePath()
    lpCtx.fill()
    // Delicate radiating leaf veins
    lpCtx.strokeStyle = "rgba(182, 224, 152, 0.46)"
    lpCtx.lineWidth = 1.6
    for (let v = 0; v < 12; v++) {
      const va = 0.42 + (v / 11) * (Math.PI * 2 - 0.84)
      lpCtx.beginPath()
      lpCtx.moveTo(64, 64)
      lpCtx.lineTo(64 + Math.cos(va) * 51, 64 + Math.sin(va) * 51)
      lpCtx.stroke()
    }
    // Dew highlight
    lpCtx.fillStyle = "rgba(235, 255, 255, 0.55)"
    lpCtx.beginPath()
    lpCtx.arc(50, 48, 3.2, 0, Math.PI * 2)
    lpCtx.fill()
    const lilyPadTex = new THREE.CanvasTexture(lpCanvas)
    lilyPadTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(lilyPadTex)

    const lilyMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: lilyPadTex,
        alphaTest: 0.4,
        side: THREE.DoubleSide,
        roughness: 0.72,
      })
    )
    const lotusMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfad4e0,
        emissive: 0xe67e9d,
        emissiveIntensity: 0.25,
        roughness: 0.58,
      })
    )
    const pondWaterGeo = trackGeo(new THREE.CircleGeometry(1, 24))
    const pondRippleGeo = trackGeo(new THREE.RingGeometry(0.16, 0.24, 24))
    const lilyGeo = trackGeo(new THREE.PlaneGeometry(0.62, 0.62))
    const lotusGeo = trackGeo(new THREE.OctahedronGeometry(0.095, 0))
    const pondMistReflectMat = isDark
      ? trackMat(
          new THREE.MeshBasicMaterial({
            color: 0xef4444,
            transparent: true,
            opacity: 0.14,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        )
      : null

    ;[
      { x: -8.9, z: 6.2, rx: 2.6, rz: 1.95, ry: 0.28 },
      { x: 9.8, z: 3.2, rx: 2.4, rz: 1.82, ry: -0.34 },
    ].forEach((pd, pIdx) => {
      const pg = new THREE.Group()
      pg.position.set(pd.x, -0.435, pd.z)
      pg.rotation.y = pd.ry

      // Shallow recessed mirror water oval
      const water = new THREE.Mesh(pondWaterGeo, pondWaterMat)
      water.rotation.x = -Math.PI / 2
      water.scale.set(pd.rx, pd.rz, 1)
      water.position.y = 0.015
      water.receiveShadow = true
      pg.add(water)

      // Natural stone rim pebbles around the pond perimeter
      const rimCount = 12
      for (let i = 0; i < rimCount; i++) {
        const ang = (i / rimCount) * Math.PI * 2 + pIdx * 0.4
        const rScale = 0.42 + seededRand(pIdx * 31 + i * 7) * 0.34
        const rx = Math.cos(ang) * (pd.rx + 0.08)
        const rz = Math.sin(ang) * (pd.rz + 0.08)
        const pebble = new THREE.Mesh(rockGeo, pondRimMat)
        pebble.position.set(rx, 0.08, rz)
        pebble.scale.set(rScale * 1.15, rScale * 0.48, rScale * 0.92)
        pebble.rotation.y = ang
        pebble.receiveShadow = true
        pg.add(pebble)
      }

      // Hanami: floating veined lily pads & layered soft pink lotus buds; Yūrei: eerie crimson reflection glow
      if (!isDark) {
        const pads = [
          { x: -0.75, z: -0.35, s: 1.0, lotus: true },
          { x: 0.82, z: 0.42, s: 0.86, lotus: false },
          { x: 0.12, z: -0.68, s: 0.78, lotus: true },
          { x: -0.3, z: 0.58, s: 0.92, lotus: false },
        ]
        pads.forEach((lp, li) => {
          const pad = new THREE.Mesh(lilyGeo, lilyMat)
          pad.rotation.x = -Math.PI / 2
          pad.position.set(lp.x, 0.028, lp.z)
          pad.scale.setScalar(lp.s)
          pad.rotation.z = li * 1.4
          pg.add(pad)
          if (lp.lotus) {
            const bud = new THREE.Mesh(lotusGeo, lotusMat)
            bud.position.set(lp.x, 0.08, lp.z)
            bud.scale.set(1.0, 0.72, 1.0)
            pg.add(bud)
            const bud2 = new THREE.Mesh(lotusGeo, lotusMat)
            bud2.position.set(lp.x, 0.068, lp.z)
            bud2.rotation.y = Math.PI * 0.25
            bud2.scale.set(1.32, 0.46, 1.32)
            pg.add(bud2)
          }
        })
      } else if (pondMistReflectMat) {
        const glowDisc = new THREE.Mesh(pondWaterGeo, pondMistReflectMat)
        glowDisc.rotation.x = -Math.PI / 2
        glowDisc.scale.set(pd.rx * 0.62, pd.rz * 0.62, 1)
        glowDisc.position.set(pIdx === 0 ? -0.3 : 0.25, 0.024, -0.15)
        pg.add(glowDisc)
      }

      // Expanding animated surface ripple ring
      const rMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: isDark ? 0xff5a6a : 0xdff8ff,
          transparent: true,
          opacity: 0.4,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
      const rMesh = new THREE.Mesh(pondRippleGeo, rMat)
      rMesh.rotation.x = -Math.PI / 2
      rMesh.position.set(pIdx === 0 ? 0.3 : -0.35, 0.032, 0.1)
      pg.add(rMesh)
      pondRippleRings.push({ mesh: rMesh, mat: rMat, phase: pIdx * 0.5 })

      scene.add(pg)
    })

    // C3. Festival Chōchin paper lanterns (ribbed bamboo rings + brush kanji) swaying along the Sandō path
    const buildChochinTex = (kanji: string) => {
      const cc = document.createElement("canvas")
      cc.width = 256
      cc.height = 128
      const chCtx = cc.getContext("2d")!
      const cg = chCtx.createLinearGradient(0, 0, 0, 128)
      if (isDark) {
        cg.addColorStop(0.0, "#4f1018")
        cg.addColorStop(0.18, "#c82834")
        cg.addColorStop(0.5, "#ff6858")
        cg.addColorStop(0.82, "#c82834")
        cg.addColorStop(1.0, "#4f1018")
      } else {
        cg.addColorStop(0.0, "#d49a4c")
        cg.addColorStop(0.18, "#ffe4a8")
        cg.addColorStop(0.5, "#fff7df")
        cg.addColorStop(0.82, "#ffe4a8")
        cg.addColorStop(1.0, "#d49a4c")
      }
      chCtx.fillStyle = cg
      chCtx.fillRect(0, 0, 256, 128)

      // Delicate horizontal pleated bamboo ribs
      chCtx.strokeStyle = isDark ? "rgba(42,10,16,0.48)" : "rgba(138,88,42,0.34)"
      chCtx.lineWidth = 2
      for (let ry = 18; ry < 118; ry += 12) {
        chCtx.beginPath()
        chCtx.moveTo(0, ry)
        chCtx.lineTo(256, ry)
        chCtx.stroke()
      }

      // Lacquered top & bottom rim bands
      chCtx.fillStyle = isDark ? "#1a0e14" : "#38241c"
      chCtx.fillRect(0, 0, 256, 10)
      chCtx.fillRect(0, 118, 256, 10)

      // Crisp brush kanji painted on both opposing faces of the sphere
      chCtx.font = "bold 46px serif"
      chCtx.textAlign = "center"
      chCtx.textBaseline = "middle"
      chCtx.fillStyle = isDark ? "#fff0e8" : "#9c261e"
      chCtx.fillText(kanji, 64, 66)
      chCtx.fillText(kanji, 192, 66)

      const tex = new THREE.CanvasTexture(cc)
      tex.colorSpace = THREE.SRGBColorSpace
      disposables.push(tex)
      return tex
    }

    const chochinPoleGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.07, 2.35, 6))
    const chochinArmGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.035, 0.58, 6))
    const chochinBodyGeo = trackGeo(new THREE.SphereGeometry(0.22, 16, 12))
    const chochinCapGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.055, 10))
    const chochinKanjis = isDark ? ["鬼", "影"] : ["桜", "花"]
    const chochinMats = chochinKanjis.map((kj) => {
      const tex = buildChochinTex(kj)
      return trackMat(
        new THREE.MeshStandardMaterial({
          map: tex,
          emissive: isDark ? 0xff7a70 : 0xffe29c,
          emissiveMap: tex,
          emissiveIntensity: isDark ? 1.55 : 0.92,
          roughness: 0.48,
        })
      )
    })
    const chochinDarkCapMat = trackMat(
      new THREE.MeshStandardMaterial({ color: isDark ? 0x1d131a : 0x3b2a22, roughness: 0.85 })
    )

    ;[
      { x: 2.35, z: 8.85, armDir: 1 },
      { x: 2.35, z: 11.25, armDir: -1 },
      { x: 7.15, z: 7.95, armDir: 1 },
      { x: 9.25, z: 11.55, armDir: -1 },
    ].forEach((ch, ci) => {
      const stand = new THREE.Group()
      stand.position.set(ch.x, -0.45, ch.z)

      const pole = new THREE.Mesh(chochinPoleGeo, woodRopeMat)
      pole.position.y = 1.175
      pole.castShadow = config.shadows
      stand.add(pole)

      const arm = new THREE.Mesh(chochinArmGeo, woodRopeMat)
      arm.rotation.x = Math.PI / 2
      arm.position.set(0, 2.22, ch.armDir * 0.25)
      stand.add(arm)

      const pivot = new THREE.Group()
      pivot.position.set(0, 2.2, ch.armDir * 0.48)

      const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 6)), trimMat)
      cord.position.y = -0.12
      pivot.add(cord)

      const body = new THREE.Mesh(chochinBodyGeo, chochinMats[ci % chochinMats.length])
      body.scale.set(0.86, 1.18, 0.86)
      body.position.y = -0.44
      pivot.add(body)

      const topCap = new THREE.Mesh(chochinCapGeo, chochinDarkCapMat)
      topCap.position.y = -0.2
      pivot.add(topCap)
      const botCap = new THREE.Mesh(chochinCapGeo, chochinDarkCapMat)
      botCap.position.y = -0.68
      pivot.add(botCap)

      stand.add(pivot)
      scene.add(stand)
      swayingChochin.push({ obj: pivot, phase: ci * 1.25 })
    })

    // C4. Outer Forest Fireflies (Hanami) / Wandering Crimson Onibi Wisps (Yūrei) — 1 draw call!
    const ffCount = config.shadows ? 28 : 16
    const ffCanvas = document.createElement("canvas")
    ffCanvas.width = 32
    ffCanvas.height = 32
    const ffCtx = ffCanvas.getContext("2d")!
    const ffGrad = ffCtx.createRadialGradient(16, 16, 1, 16, 16, 15)
    if (isDark) {
      ffGrad.addColorStop(0.0, "rgba(255, 220, 220, 1)")
      ffGrad.addColorStop(0.35, "rgba(255, 68, 68, 0.85)")
      ffGrad.addColorStop(1.0, "rgba(185, 28, 28, 0)")
    } else {
      ffGrad.addColorStop(0.0, "rgba(255, 255, 232, 1)")
      ffGrad.addColorStop(0.35, "rgba(252, 224, 96, 0.82)")
      ffGrad.addColorStop(1.0, "rgba(245, 178, 56, 0)")
    }
    ffCtx.fillStyle = ffGrad
    ffCtx.fillRect(0, 0, 32, 32)
    const ffTex = new THREE.CanvasTexture(ffCanvas)
    disposables.push(ffTex)

    const ffPositions = new Float32Array(ffCount * 3)
    const ffMeta: Array<{ rad: number; ang: number; baseY: number; speed: number; phase: number }> = []
    for (let i = 0; i < ffCount; i++) {
      const ang = seededRand(i * 101 + 3) * Math.PI * 2
      const rad = 6.8 + seededRand(i * 107 + 7) * 11.4
      const baseY = 0.25 + seededRand(i * 113 + 11) * 2.9
      ffMeta.push({
        rad,
        ang,
        baseY,
        speed: 0.08 + seededRand(i * 127) * 0.16,
        phase: seededRand(i * 131) * Math.PI * 2,
      })
      ffPositions[i * 3] = Math.cos(ang) * rad
      ffPositions[i * 3 + 1] = baseY
      ffPositions[i * 3 + 2] = Math.sin(ang) * rad
    }
    const ffGeo = trackGeo(new THREE.BufferGeometry())
    ffGeo.setAttribute("position", new THREE.BufferAttribute(ffPositions, 3))
    const ffMat = trackMat(
      new THREE.PointsMaterial({
        map: ffTex,
        size: isDark ? 0.56 : 0.44,
        transparent: true,
        opacity: isDark ? 0.92 : 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    const fireflyPoints = new THREE.Points(ffGeo, ffMat)
    scene.add(fireflyPoints)

    // Small fixed side stone lanterns for ambiance (with Kumiko washi lattice windows)
    const sideLanternPostGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.22, 1.1, 8))
    const sideLanternBoxGeo = trackGeo(new THREE.BoxGeometry(0.38, 0.36, 0.38))
    const sideLanternRoofGeo = trackGeo(new THREE.ConeGeometry(0.54, 0.34, 6))
    const sideLanternBoxMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: kumikoBoxTex,
        emissive: isDark ? 0xff7066 : 0xffdf96,
        emissiveMap: kumikoBoxTex,
        emissiveIntensity: isDark ? 1.55 : 1.05,
        roughness: 0.44,
      })
    )
    ;[
      { x: -3.8, z: -0.2 },
      { x: 3.8, z: -0.2 },
    ].forEach(({ x, z }) => {
      const post = new THREE.Mesh(sideLanternPostGeo, stoneMat)
      post.position.set(x, 0.55, z)
      post.castShadow = config.shadows
      scene.add(post)

      const firebox = new THREE.Mesh(sideLanternBoxGeo, sideLanternBoxMat)
      firebox.position.set(x, 1.28, z)
      scene.add(firebox)

      const roof = new THREE.Mesh(sideLanternRoofGeo, stoneMat)
      roof.position.set(x, 1.62, z)
      roof.castShadow = config.shadows
      scene.add(roof)

      // Subtle warm/crimson local fill so the Torii gate flanks & fence read clearly in dark mode
      if (isDark) {
        const lGlow = new THREE.PointLight(0xff4d4d, 4.6, 8.2, 1.5)
        lGlow.position.set(x, 1.38, z)
        scene.add(lGlow)
      }
    })

    // ── Floating 3D Particles scaled by Graphics Preset (tumbling Sakura petals / glowing embers) ──
    const pCount = config.particleCount
    const pCanvas = document.createElement("canvas")
    pCanvas.width = 64
    pCanvas.height = 64
    const ptCtx = pCanvas.getContext("2d")!
    ptCtx.clearRect(0, 0, 64, 64)
    if (isDark) {
      // Soft radiant crimson-orange ember sprite (replaces hard square pixels)
      const eg = ptCtx.createRadialGradient(32, 32, 2, 32, 32, 28)
      eg.addColorStop(0.0, "rgba(255, 240, 210, 1)")
      eg.addColorStop(0.28, "rgba(255, 92, 72, 0.92)")
      eg.addColorStop(0.62, "rgba(190, 28, 36, 0.4)")
      eg.addColorStop(1.0, "rgba(120, 12, 20, 0)")
      ptCtx.fillStyle = eg
      ptCtx.fillRect(0, 0, 64, 64)
    } else {
      // Delicate notched heart-shaped Sakura petal (white base → blush pink tip)
      const pg = ptCtx.createLinearGradient(32, 6, 32, 58)
      pg.addColorStop(0.0, "#fff6f9")
      pg.addColorStop(0.45, "#f9bfd1")
      pg.addColorStop(1.0, "#ea86a6")
      ptCtx.fillStyle = pg
      ptCtx.beginPath()
      ptCtx.moveTo(32, 58)
      ptCtx.bezierCurveTo(6, 44, 6, 16, 22, 10)
      ptCtx.quadraticCurveTo(28, 8, 32, 18)
      ptCtx.quadraticCurveTo(36, 8, 42, 10)
      ptCtx.bezierCurveTo(58, 16, 58, 44, 32, 58)
      ptCtx.closePath()
      ptCtx.fill()
    }
    const pTex = new THREE.CanvasTexture(pCanvas)
    pTex.colorSpace = THREE.SRGBColorSpace
    disposables.push(pTex)

    const pGeo = new THREE.BufferGeometry()
    const positions = new Float32Array(pCount * 3)
    const speeds = new Float32Array(pCount)
    const pData: Array<{
      x: number
      y: number
      z: number
      rx: number
      ry: number
      rz: number
      vrx: number
      vry: number
      scale: number
      phase: number
    }> = []
    for (let i = 0; i < pCount; i++) {
      const px = (Math.random() - 0.5) * 18
      const py = Math.random() * 6.5
      const pz = (Math.random() - 0.5) * 16
      positions[i * 3] = px
      positions[i * 3 + 1] = py
      positions[i * 3 + 2] = pz
      speeds[i] = 0.005 + Math.random() * 0.009
      pData.push({
        x: px,
        y: py,
        z: pz,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 0.04,
        vry: (Math.random() - 0.5) * 0.035,
        scale: 0.72 + Math.random() * 0.68,
        phase: Math.random() * Math.PI * 2,
      })
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3))
    const pMat = new THREE.PointsMaterial({
      map: pTex,
      size: isDark ? 0.28 : 0.24,
      transparent: true,
      opacity: isDark ? 0.92 : 0.88,
      depthWrite: false,
      blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
    })

    // Hanami uses true 3D tumbling instanced petal planes; Yūrei uses glowing additive ember points
    let petalInst: THREE.InstancedMesh | null = null
    if (!isDark) {
      const petalPlaneGeo = trackGeo(new THREE.PlaneGeometry(0.18, 0.18))
      const petalPlaneMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: pTex,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          depthWrite: false,
          color: 0xffffff,
        })
      )
      petalInst = new THREE.InstancedMesh(petalPlaneGeo, petalPlaneMat, pCount)
      const pTints = [0xffffff, 0xffeef4, 0xfcd5e3, 0xfff8fa]
      pData.forEach((pd, i) => {
        instDummy.position.set(pd.x, pd.y, pd.z)
        instDummy.rotation.set(pd.rx, pd.ry, pd.rz)
        instDummy.scale.setScalar(pd.scale)
        instDummy.updateMatrix()
        petalInst!.setMatrixAt(i, instDummy.matrix)
        instColor.setHex(pTints[i % pTints.length])
        petalInst!.setColorAt(i, instColor)
      })
      petalInst.instanceMatrix.needsUpdate = true
      if (petalInst.instanceColor) petalInst.instanceColor.needsUpdate = true
      scene.add(petalInst)
    } else {
      const points = new THREE.Points(pGeo, pMat)
      scene.add(points)
    }

    // ── Click-to-Move Ground Target Ripple Ring (Ala RPG point-and-click feedback) ──
    const clickRippleMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: isDark ? 0xff5a5a : 0xf59e0b,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    const clickRippleMesh = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.18, 0.3, 28)),
      clickRippleMat
    )
    clickRippleMesh.rotation.x = -Math.PI / 2
    clickRippleMesh.visible = false
    scene.add(clickRippleMesh)
    let clickRippleAge = 99
    const spawnClickRipple = (x: number, y: number, z: number) => {
      clickRippleMesh.position.set(x, y + 0.03, z)
      clickRippleMesh.scale.setScalar(0.55)
      clickRippleMesh.visible = true
      clickRippleMat.opacity = 0.85
      clickRippleAge = 0
    }
    const groundMeshes: THREE.Object3D[] = [pedestal, outerFloor]

    // ── Interaction: Raycaster for dragging Orb, Click-to-Move ground, Bell & Orbit Camera ──
    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.05)
    const intersectPt = new THREE.Vector3()

    let mode: "none" | "orbit" | "dragOrb" = "none"
    let downX = 0
    let downY = 0
    let lastX = 0
    let lastY = 0
    let dragMoved = false
    const keys = new Set<string>()
    const targetOrbPos = orbGroup.position.clone()

    const updateNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    }

    const finishMatsuriCine = () => {
      matsuriCineAge = -1
      matsuriCineActiveRef.current = false
      matsuriCineCaptionLast = ""
      setMatsuriCineActive(false)
      setMatsuriCineCaption(null)
      setMatsuriFlash(false)
      if (matsuriFlashTimerRef.current) {
        clearTimeout(matsuriFlashTimerRef.current)
        matsuriFlashTimerRef.current = null
      }
      // Ease smoothly back to framing that shows the Torii gate + rising lanterns
      camTargetGoal.copy(defaultTarget)
      sphericalTarget.theta = 0
      sphericalTarget.phi = 1.28
      sphericalTarget.radius = 9.6
      setCameraModeRef.current("sanctuary")
      // Reveal Collected Charm (Secret Omamori) right AFTER the cinematic concludes!
      setOmamoriModalOpen(true)
      playZenSound("paper", false)
    }

    const startMatsuriCine = () => {
      if (isDark) return
      stopIntroRef.current()
      setOmamoriModalOpen(false)
      setCodexOpen(false)
      setShortcutsOpen(false)
      setOrbHint(null)
      mode = "none"
      keys.clear()
      walkAutoWalking = false
      // Activate Matsuri state, persist Secret Omamori, and trigger opening chime WITHOUT opening modal yet
      triggerMatsuriRef.current(false)
      matsuriCineAge = 0
      matsuriCineChime2 = false
      matsuriCineChime3 = false
      matsuriCineCaptionLast = "Twenty chimes echo through the sacred arch…"
      matsuriCineActiveRef.current = true
      setMatsuriCineActive(true)
      setMatsuriCineCaption(matsuriCineCaptionLast)
      setMatsuriFlash(true)
      if (matsuriFlashTimerRef.current) clearTimeout(matsuriFlashTimerRef.current)
      matsuriFlashTimerRef.current = setTimeout(() => {
        setMatsuriFlash(false)
        matsuriFlashTimerRef.current = null
      }, 900)
      // Kick off bell resonance & golden bloom right away
      orbLight.intensity = 18
      bellVel = 0.36
      bellPulseAge = 0
      bellPulseRing.visible = true
      bellPulseRing.scale.setScalar(1)
      bellRingMat.opacity = 1
      // Make sure we exit Walk mode for the aerial choreography (walkStateRef preserves player's footprint)
      cameraModeRef.current = "sanctuary"
      setCameraMode("sanctuary")
    }
    startMatsuriCineRef.current = startMatsuriCine
    skipMatsuriCineRef.current = () => {
      if (matsuriCineAge >= 0) finishMatsuriCine()
    }

    // Tahap 3: Blackout -> Heartbeat silence -> Violent close-up Oni jumpscare -> Glitch fade into patrolling Oni
    triggerOniAwakenRef.current = () => {
      if (!isDark) return
      stopIntroRef.current()
      setCodexOpen(false)
      setShortcutsOpen(false)
      setOrbHint(null)
      if (oniJumpscareTimerRef.current) clearTimeout(oniJumpscareTimerRef.current)
      if (oniPhase2TimerRef.current) clearTimeout(oniPhase2TimerRef.current)
      if (oniPhase3TimerRef.current) clearTimeout(oniPhase3TimerRef.current)

      // Phase 1: Instant blackout + power-down + heartbeat silence (~920ms)
      setOniScarePhase("blackout")
      playZenSound("blackout", true)
      oniShakeAge = 0
      oniShakePower = 0.08

      // Phase 2: Sudden full-screen horror close-up lunge + shriek + violent camera shake (~980ms)
      oniJumpscareTimerRef.current = setTimeout(() => {
        oniActiveRef.current = true
        setOniActive(true)
        oniPatrolAngle = -0.35 // Spawns right near the bell watching the player!
        oniPauseTimer = 2.0
        oniAggroAge = 0
        oniShakeAge = 0
        oniShakePower = 0.56
        setOniScarePhase("impact")
        playZenSound("jumpscare", true)
        oniJumpscareTimerRef.current = null
      }, 920)

      // Phase 3: Quick VHS static fade back into the crimson shrine with the Oni staring at you
      oniPhase2TimerRef.current = setTimeout(() => {
        setOniScarePhase("fade")
        oniPhase2TimerRef.current = null
      }, 1900)

      // Phase 4: Back to gameplay — no calm spoiler toast, player feels the guardian stalking the shrine
      oniPhase3TimerRef.current = setTimeout(() => {
        setOniScarePhase("idle")
        setOrbHint("鬼 The bell guardian is awake. Tread carefully…")
        setTimeout(() => setOrbHint(null), 3600)
        oniPhase3TimerRef.current = null
      }, 2350)
    }

    calmOniRef.current = (reason?: string) => {
      if (!oniActiveRef.current) return
      oniActiveRef.current = false
      setOniActive(false)
      setOniWarnFlash(false)
      playZenSound("gong", true)
      setOrbHint(reason || "The Guardian Oni sinks back into the mist. The bell is free.")
      setTimeout(() => setOrbHint(null), 3200)
    }

    // Restart Ritual (New Game+ keeps collected 桜守 badge, or Full Reset clears localStorage too)
    resetRitualRef.current = (fullReset = false) => {
      stopIntroRef.current()
      if (drainWarpTimer) {
        clearTimeout(drainWarpTimer)
        drainWarpTimer = null
      }
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current)
        revealTimerRef.current = null
      }
      if (oniJumpscareTimerRef.current) {
        clearTimeout(oniJumpscareTimerRef.current)
        oniJumpscareTimerRef.current = null
      }
      if (oniPhase2TimerRef.current) {
        clearTimeout(oniPhase2TimerRef.current)
        oniPhase2TimerRef.current = null
      }
      if (oniPhase3TimerRef.current) {
        clearTimeout(oniPhase3TimerRef.current)
        oniPhase3TimerRef.current = null
      }
      if (oniWarnTimerRef.current) {
        clearTimeout(oniWarnTimerRef.current)
        oniWarnTimerRef.current = null
      }

      // Reset bell & intro screen seal
      bellRingsRef.current = 0
      setBellRings(0)
      screenRevealedRef.current = false
      setScreenRevealed(false)
      screenUnlockedOnceRef.current = false
      setScreenUnlockedOnce(false)
      setShortcutsOpen(false)
      setIntroPlayedOnce(false)

      // Dock Spirit Orb & extinguish all 6 outer lanterns
      orbAwakenedRef.current = false
      setOrbAwakened(false)
      targetOrbPos.set(orbDockX, orbDockedY, orbDockZ)
      awakenedTotal = 0
      setLitLanternCount(0)
      for (let i = 0; i < reactiveLanterns.length; i++) {
        reactiveLanterns[i].lit = false
        reactiveLanterns[i].litAmount = 0
      }

      // Refill Chōzubachi basin quest
      scoopsLeft = 3
      setWaterLeft(3)
      drainingFinal = false
      setBasinDraining(false)
      waterTargetY = waterFullY
      scoopAnim = -1

      // Clear active Matsuri / Oni world states
      matsuriActiveRef.current = false
      setMatsuriActive(false)
      matsuriCineAge = -1
      matsuriCineActiveRef.current = false
      setMatsuriCineActive(false)
      setMatsuriCineCaption(null)
      setMatsuriFlash(false)
      oniActiveRef.current = false
      setOniActive(false)
      setOniScarePhase("idle")
      setOniWarnFlash(false)
      setOmamoriModalOpen(false)
      setOmamoriJustUnlocked(false)
      setRestartConfirmOpen(false)

      // Optional full reset removes persisted Secret Omamori badge
      if (fullReset) {
        setOmamoriUnlocked(false)
        setOmamoriUnlockedAt(null)
        try {
          window.localStorage.removeItem(OMAMORI_STORAGE_KEY)
        } catch {
          // Ignore storage errors
        }
      }

      // Reset saved walk position & return to clean Kuil framing
      walkStateRef.current = { x: 0.25, z: 7.95, yaw: -1.82, pitch: -0.14, hasMoved: false }
      walkPos.set(0.25, -0.45, 7.95)
      walkYaw = -1.82
      walkYawTarget = -1.82
      walkPitch = -0.14
      walkPitchTarget = -0.14
      walkAutoWalking = false
      applyCameraMode("sanctuary", true)

      playZenSound("chime", isDark)
      setOrbHint(
        fullReset
          ? "Sanctuary fully reset — begin anew!"
          : "Ritual restarted! Your collected badges remain safe."
      )
      setTimeout(() => setOrbHint(null), 2800)
    }

    const onPointerDown = (e: PointerEvent) => {
      if (matsuriCineActiveRef.current) return
      updateNdc(e)
      downX = e.clientX
      downY = e.clientY
      lastX = e.clientX
      lastY = e.clientY
      dragMoved = false
      raycaster.setFromCamera(pointerNdc, camera)

      // Check Bell click first — every 5 rings smoothly reveals & auto-plays (or hides) the video screen!
      if (raycaster.intersectObject(bellMesh, false).length > 0) {
        // Tahap 3: Guardian Oni intercepts bell clicks whenever patrolling close to the Suzu bell!
        if (isDark && oniActiveRef.current) {
          const oniDistToBell = Math.hypot(oniGroup.position.x - 2.92, oniGroup.position.z - -1.55)
          if (oniDistToBell < 5.2) {
            oniAggroAge = 0
            oniPauseTimer = Math.max(oniPauseTimer, 1.35)
            oniShakeAge = 0
            oniShakePower = 0.2
            playZenSound("oniWarn", true)
            setOniWarnFlash(true)
            if (oniWarnTimerRef.current) clearTimeout(oniWarnTimerRef.current)
            oniWarnTimerRef.current = setTimeout(() => {
              setOniWarnFlash(false)
              oniWarnTimerRef.current = null
            }, 420)
            setOrbHint("鬼 The Guardian Oni blocks the bell! Wait until it patrols away or calm it (6/6 lanterns / 鎮).")
            setTimeout(() => setOrbHint(null), 2600)
            return
          }
        }

        const nextTotal = bellRingsRef.current + 1
        bellRingsRef.current = nextTotal
        setBellRings(nextTotal)

        // Subtle dread tension build-up in Yūrei rings 15–19 (NO spoiler text — bell drops lower & shrine dims!)
        const yureiTension =
          isDark && !oniActiveRef.current && nextTotal >= 15 && nextTotal < ONI_BELL_TARGET
            ? (nextTotal - 14) / 5
            : 0
        const bellPitch = yureiTension > 0 ? 1 - yureiTension * 0.28 : 1
        if (yureiTension > 0) {
          oniShakeAge = 0
          oniShakePower = 0.04 + yureiTension * 0.08
        }

        const cycle = nextTotal % 5
        bellVel = (Math.random() > 0.5 ? 1 : -1) * (cycle === 0 ? 0.34 : 0.24)
        bellPulseAge = 0
        bellPulseRing.visible = true
        bellPulseRing.scale.setScalar(1)
        bellRingMat.opacity = cycle === 0 ? 0.95 : 0.65
        orbLight.intensity = isDark ? (yureiTension > 0 ? 4.5 : 16) : 10

        if (cycle === 0) {
          const isFirstUnlock = !screenUnlockedOnceRef.current
          const nextShow = !screenRevealedRef.current
          screenRevealedRef.current = nextShow
          screenUnlockedOnceRef.current = true
          setScreenRevealed(nextShow)
          setScreenUnlockedOnce(true)
          if (revealTimerRef.current) {
            clearTimeout(revealTimerRef.current)
            revealTimerRef.current = null
          }

          // Tahap 2: 20× Hanami bell blessing launches the 3-act Sakura Matsuri cinematic, THEN reveals the Collected Charm!
          if (!isDark && nextTotal === MATSURI_BELL_TARGET) {
            startMatsuriCineRef.current()
          } else if (isDark && nextTotal === ONI_BELL_TARGET) {
            // Tahap 3: 20× Yūrei bell triggers blackout -> heartbeat -> horror close-up jumpscare -> Guardian Oni!
            triggerOniAwakenRef.current()
          } else {
            playZenSound(isDark ? "gong" : "chime", isDark, bellPitch)
            if (nextShow && isFirstUnlock) {
              setOrbHint("Sacred Seal unlocked! Playing Sanctuary Intro...")
              revealTimerRef.current = setTimeout(() => {
                startIntroRef.current()
                revealTimerRef.current = null
              }, 520)
            } else if (!isDark && !matsuriActiveRef.current && nextTotal === 15) {
              setOrbHint("🌸 The sakura wind stirs... Ring 5 more times!")
            } else if (nextShow) {
              setOrbHint("Video screen revealed · Click screen or right shortcuts to play")
            } else {
              stopIntroRef.current()
              setOrbHint("Video screen sealed away · Ring bell 5× to recall")
            }
            setTimeout(() => setOrbHint(null), 2400)
          }
        } else {
          playZenSound(isDark ? "gong" : "chime", isDark, bellPitch)
          const matsuriHint =
            !isDark && !matsuriActiveRef.current && nextTotal > 15 && nextTotal < MATSURI_BELL_TARGET
              ? ` · ${MATSURI_BELL_TARGET - nextTotal} more for Sakura blessing!`
              : ""
          setOrbHint(
            yureiTension > 0
              ? null
              : screenRevealedRef.current
                ? `🔔 ${cycle}/5 · Ring ${5 - cycle} more to hide screen${matsuriHint}`
                : screenUnlockedOnceRef.current
                  ? `🔔 ${cycle}/5 · Ring ${5 - cycle} more to show screen${matsuriHint}`
                  : `🔔 ${cycle}/5 · Ring ${5 - cycle} more to reveal intro`
          )
          if (yureiTension === 0) setTimeout(() => setOrbHint(null), 1600)
        }
        return
      }

      // Check Spirit Orb / Pedestal click — awakens orb when docked, recalls it when pedestal clicked empty
      if (cameraModeRef.current !== "walk") {
        const hitOrbDirect =
          raycaster.intersectObject(orbCore, false).length > 0 ||
          raycaster.intersectObject(orbCage, false).length > 0
        const hitPedestal = raycaster.intersectObject(orbPedestalHit, false).length > 0

        if (!orbAwakenedRef.current && (hitOrbDirect || hitPedestal)) {
          orbAwakenedRef.current = true
          setOrbAwakened(true)
          mode = "dragOrb"
          renderer.domElement.style.cursor = "grabbing"
          playZenSound(isDark ? "flame" : "chime", isDark)
          orbLight.intensity = isDark ? 15.5 : 10.5
          spawnClickRipple(orbDockX, 0.02, orbDockZ)
          setOrbHint("Guide Orb awakened! Drag, click floor, or use WASD")
          setTimeout(() => setOrbHint(null), 2600)
          return
        }

        if (orbAwakenedRef.current && hitOrbDirect) {
          mode = "dragOrb"
          renderer.domElement.style.cursor = "grabbing"
          playZenSound("flame", isDark)
          setOrbHint("Guide Orb near outer lanterns to awaken them!")
          return
        }

        if (orbAwakenedRef.current && hitPedestal) {
          orbAwakenedRef.current = false
          setOrbAwakened(false)
          targetOrbPos.set(orbDockX, orbDockedY, orbDockZ)
          playZenSound("wood", isDark)
          spawnClickRipple(orbDockX, 0.02, orbDockZ)
          setOrbHint("Guide Orb returned to its pedestal")
          setTimeout(() => setOrbHint(null), 2000)
          return
        }
      }

      // Check Chōzubachi basin click — scoop water!
      if (raycaster.intersectObject(basinHitMesh, false).length > 0) {
        scoopWaterRef.current()
        return
      }

      // Check Ground Lantern click — smoothly send the Guide Orb over if awakened
      const lanternHits = raycaster.intersectObjects(lanternHitMeshes, false)
      if (lanternHits.length > 0) {
        if (!orbAwakenedRef.current) {
          playZenSound("wood", isDark)
          setOrbHint("Click the Spirit Orb on its pedestal first to awaken it!")
          setTimeout(() => setOrbHint(null), 2400)
          return
        }
        const hitTarget = lanternHits[0].object
        const targetLantern = reactiveLanterns.find((l) => l.hitMesh === hitTarget)
        if (targetLantern) {
          targetOrbPos.x = THREE.MathUtils.clamp(targetLantern.x, ORB_MIN_X, ORB_MAX_X)
          targetOrbPos.z = THREE.MathUtils.clamp(targetLantern.z, ORB_MIN_Z, ORB_MAX_Z)
          spawnClickRipple(targetLantern.x, -0.45, targetLantern.z)
          playZenSound("flame", isDark)
          setOrbHint("Guiding light to lantern...")
          setTimeout(() => setOrbHint(null), 1200)
          return
        }
      }

      // Check Torii Video Screen click (only when screen is revealed!)
      if (
        screenRevealedRef.current &&
        screenRevealAnim > 0.7 &&
        raycaster.intersectObject(screenPlane, false).length > 0
      ) {
        const vid = videoRef.current
        if (vid && (vid.readyState >= 1 || activePosterSrc)) {
          playIntroRef.current()
          return
        }
      }

      mode = "orbit"
      renderer.domElement.style.cursor = "grabbing"
    }

    const onPointerMove = (e: PointerEvent) => {
      if (mode === "orbit") {
        const dx = e.clientX - lastX
        const dy = e.clientY - lastY
        lastX = e.clientX
        lastY = e.clientY
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
          dragMoved = true
        }
        if (cameraModeRef.current === "walk") {
          // First-person free look 360° yaw & clamped pitch
          walkYawTarget -= dx * 0.0052
          walkPitchTarget = THREE.MathUtils.clamp(walkPitchTarget - dy * 0.0042, -0.68, 0.56)
        } else {
          sphericalTarget.theta -= dx * 0.0065
          sphericalTarget.phi = THREE.MathUtils.clamp(sphericalTarget.phi - dy * 0.005, 0.72, 1.52)
        }
        return
      }

      if (mode === "dragOrb") {
        updateNdc(e)
        raycaster.setFromCamera(pointerNdc, camera)
        if (raycaster.ray.intersectPlane(dragPlane, intersectPt)) {
          targetOrbPos.x = THREE.MathUtils.clamp(intersectPt.x, ORB_MIN_X, ORB_MAX_X)
          targetOrbPos.z = THREE.MathUtils.clamp(intersectPt.z, ORB_MIN_Z, ORB_MAX_Z)
        }
        return
      }

      // Hover cursor feedback
      updateNdc(e)
      raycaster.setFromCamera(pointerNdc, camera)
      const hitBell = raycaster.intersectObject(bellMesh, false).length > 0
      const hitOrb =
        cameraModeRef.current !== "walk" &&
        (raycaster.intersectObject(orbCore, false).length > 0 ||
          raycaster.intersectObject(orbCage, false).length > 0 ||
          raycaster.intersectObject(orbPedestalHit, false).length > 0)
      const hitLantern = raycaster.intersectObjects(lanternHitMeshes, false).length > 0
      const hitBasin = raycaster.intersectObject(basinHitMesh, false).length > 0
      const hitScreen =
        screenRevealedRef.current &&
        screenRevealAnim > 0.7 &&
        videoRef.current !== null &&
        (videoRef.current.readyState >= 1 || Boolean(activePosterSrc)) &&
        raycaster.intersectObject(screenPlane, false).length > 0
      renderer.domElement.style.cursor =
        hitBell || hitOrb || hitLantern || hitBasin || hitScreen ? "pointer" : "grab"
    }

    const onPointerUp = (e: PointerEvent) => {
      if (matsuriCineActiveRef.current) {
        mode = "none"
        return
      }
      // Short click on courtyard floor = RPG Click-to-Move for the Guide Orb
      if (mode === "orbit" && !dragMoved && !cutsceneActiveRef.current) {
        updateNdc(e)
        raycaster.setFromCamera(pointerNdc, camera)
        const hits = raycaster.intersectObjects(groundMeshes, false)
        if (hits.length > 0) {
          const pt = hits[0].point
          if (cameraModeRef.current === "walk") {
            const wx = THREE.MathUtils.clamp(pt.x, -14.0, 14.0)
            const wz = THREE.MathUtils.clamp(pt.z, -12.0, 14.5)
            walkTargetPos.set(wx, getGroundHeight(wx, wz), wz)
            walkAutoWalking = true
            spawnClickRipple(wx, pt.y, wz)
          } else if (orbAwakenedRef.current) {
            const gx = THREE.MathUtils.clamp(pt.x, ORB_MIN_X, ORB_MAX_X)
            const gz = THREE.MathUtils.clamp(pt.z, ORB_MIN_Z, ORB_MAX_Z)
            targetOrbPos.x = gx
            targetOrbPos.z = gz
            spawnClickRipple(gx, pt.y, gz)
          }
        }
      }
      mode = "none"
      renderer.domElement.style.cursor = "grab"
      setOrbHint(null)
    }

    const onWheel = (e: WheelEvent) => {
      if (matsuriCineActiveRef.current) return
      if (cameraModeRef.current === "walk") return
      e.preventDefault()
      sphericalTarget.radius = THREE.MathUtils.clamp(
        sphericalTarget.radius + e.deltaY * 0.005,
        cameraModeRef.current === "orb" ? 3.8 : 5.4,
        14.0
      )
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const k = e.key.toLowerCase()
      if (matsuriCineActiveRef.current) {
        if (k === "escape" && !e.repeat) {
          skipMatsuriCineRef.current()
        }
        return
      }
      if (k === "v" && !e.repeat) {
        const order: Array<"sanctuary" | "orb" | "walk"> = ["sanctuary", "orb", "walk"]
        const nextIdx = (order.indexOf(cameraModeRef.current) + 1) % order.length
        setCameraModeRef.current(order[nextIdx])
        return
      }
      if (k === "q" && !e.repeat) {
        setQuestOpen((prev) => !prev)
        playZenSound("paper", isDark)
        return
      }
      if (k === "e" && !e.repeat && lastNearBasinState) {
        scoopWaterRef.current()
        return
      }
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        keys.add(k)
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase())
    }

    renderer.domElement.style.cursor = "grab"
    renderer.domElement.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)

    const onResize = () => {
      if (!container) return
      width = container.clientWidth || window.innerWidth
      height = container.clientHeight || window.innerHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    window.addEventListener("resize", onResize)

    // ── Animation Loop ──
    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()

      // Camera-relative WASD / Arrow movement: drives Walker in Walk mode, or Guide Orb in Sanctuary/Orb modes
      let inputFwd = 0
      let inputRight = 0
      if (keys.has("w") || keys.has("arrowup")) inputFwd += 1
      if (keys.has("s") || keys.has("arrowdown")) inputFwd -= 1
      if (keys.has("a") || keys.has("arrowleft")) inputRight -= 1
      if (keys.has("d") || keys.has("arrowright")) inputRight += 1

      const isWalkMode = cameraModeRef.current === "walk" && !cutsceneActiveRef.current && !drainingFinal
      let isWalkingNow = false
      if (isWalkMode) {
        const walkSpd = 0.088
        if (inputFwd !== 0 || inputRight !== 0) {
          walkAutoWalking = false
          const len = Math.hypot(inputFwd, inputRight)
          const nf = inputFwd / len
          const nr = inputRight / len
          const sinY = Math.sin(walkYaw)
          const cosY = Math.cos(walkYaw)
          walkPos.x += (-sinY * nf + cosY * nr) * walkSpd
          walkPos.z += (-cosY * nf - sinY * nr) * walkSpd
          walkTargetPos.x = walkPos.x
          walkTargetPos.z = walkPos.z
          isWalkingNow = true
        } else if (walkAutoWalking) {
          const dx = walkTargetPos.x - walkPos.x
          const dz = walkTargetPos.z - walkPos.z
          const dist = Math.hypot(dx, dz)
          if (dist > 0.14) {
            const step = Math.min(walkSpd * 0.95, dist)
            walkPos.x += (dx / dist) * step
            walkPos.z += (dz / dist) * step
            isWalkingNow = true
          } else {
            walkAutoWalking = false
          }
        }
        walkPos.x = THREE.MathUtils.clamp(walkPos.x, -14.0, 14.0)
        walkPos.z = THREE.MathUtils.clamp(walkPos.z, -12.0, 14.5)
        // Keep a comfortable personal buffer around the carved Chōzubachi basin
        const bdx = walkPos.x - basinX
        const bdz = walkPos.z - basinZ
        const bDist = Math.hypot(bdx, bdz)
        if (bDist < 1.38 && bDist > 0.001) {
          walkPos.x = basinX + (bdx / bDist) * 1.38
          walkPos.z = basinZ + (bdz / bDist) * 1.38
          walkAutoWalking = false
        }
        const groundY = getGroundHeight(walkPos.x, walkPos.z)
        walkEyeY += (groundY + 1.55 - walkEyeY) * 0.14
        if (isWalkingNow) {
          walkStateRef.current.hasMoved = true
          walkBobPhase += 0.18
          const now = performance.now()
          if (now - lastFootstepAt > 420) {
            lastFootstepAt = now
            playZenSound("wood", isDark)
          }
        }
        persistWalkState()
      } else if (orbAwakenedRef.current && (inputFwd !== 0 || inputRight !== 0)) {
        const moveSpd = 0.095
        const len = Math.hypot(inputFwd, inputRight)
        const nf = inputFwd / len
        const nr = inputRight / len
        const sinT = Math.sin(spherical.theta)
        const cosT = Math.cos(spherical.theta)
        targetOrbPos.x += (-sinT * nf + cosT * nr) * moveSpd
        targetOrbPos.z += (-cosT * nf - sinT * nr) * moveSpd
      }
      if (!orbAwakenedRef.current) {
        targetOrbPos.x = orbDockX
        targetOrbPos.z = orbDockZ
      } else {
        targetOrbPos.x = THREE.MathUtils.clamp(targetOrbPos.x, ORB_MIN_X, ORB_MAX_X)
        targetOrbPos.z = THREE.MathUtils.clamp(targetOrbPos.z, ORB_MIN_Z, ORB_MAX_Z)
      }

      const targetOrbY = orbAwakenedRef.current
        ? orbFlightY + Math.sin(elapsed * 2.2) * 0.14
        : orbDockedY + Math.sin(elapsed * 1.4) * 0.018
      orbGroup.position.x += (targetOrbPos.x - orbGroup.position.x) * 0.14
      orbGroup.position.z += (targetOrbPos.z - orbGroup.position.z) * 0.14
      orbGroup.position.y += (targetOrbY - orbGroup.position.y) * 0.12
      orbCage.rotation.x += orbAwakenedRef.current ? 0.014 : 0.003
      orbCage.rotation.y += orbAwakenedRef.current ? 0.022 : 0.006

      // Pulse the pedestal seal ring invitingly while docked (subtler when orb is out flying)
      const targetCoreEmissive = orbAwakenedRef.current
        ? isDark ? 2.45 : 1.75
        : isDark ? 1.55 : 1.05
      orbCoreMat.emissiveIntensity += (targetCoreEmissive - orbCoreMat.emissiveIntensity) * 0.08
      const dockPulse = Math.sin(elapsed * (orbAwakenedRef.current ? 1.8 : 3.2))
      orbDockRingMat.opacity = orbAwakenedRef.current
        ? 0.2 + dockPulse * 0.06
        : 0.48 + dockPulse * 0.2
      orbDockRing.scale.setScalar(
        orbAwakenedRef.current ? 0.96 : 1.0 + dockPulse * 0.06
      )

      // Animate click-to-move ground ripple ring
      if (clickRippleAge < 0.65) {
        clickRippleAge += Math.min(0.05, Math.max(0.008, elapsed - lastElapsed))
        const p = Math.min(1, clickRippleAge / 0.65)
        const easeOut = 1 - Math.pow(1 - p, 3)
        clickRippleMesh.scale.setScalar(0.55 + easeOut * 1.65)
        clickRippleMat.opacity = (1 - p) * 0.85
        if (p >= 1) clickRippleMesh.visible = false
      }

      // Check proximity awakening for outer Spirit Lanterns
      for (let i = 0; i < reactiveLanterns.length; i++) {
        const l = reactiveLanterns[i]
        const dist = Math.hypot(orbGroup.position.x - l.x, orbGroup.position.z - l.z)
        if (!l.lit && dist < 2.25) {
          l.lit = true
          awakenedTotal += 1
          setLitLanternCount(awakenedTotal)
          orbLight.intensity = isDark ? 15.5 : 10.5
          const now = performance.now()
          if (now - lastLanternSoundAt > 140) {
            lastLanternSoundAt = now
            if (awakenedTotal === reactiveLanterns.length) {
              if (isDark && oniActiveRef.current) {
                calmOniRef.current("All 6 lanterns awakened — the Guardian Oni returns to slumber.")
              } else {
                playZenSound(isDark ? "gong" : "chime", isDark)
                setOrbHint("All 6 Sanctuary Lanterns awakened! ✨")
                setTimeout(() => setOrbHint(null), 2600)
              }
            } else {
              playZenSound("chime", isDark)
            }
          }
        }

        const proximityGlow = dist < 3.4 ? (1 - dist / 3.4) * 0.38 : 0
        const targetLit = l.lit ? 1 : proximityGlow
        l.litAmount += (targetLit - l.litAmount) * 0.085

        // Float upward & gently hover once awakened
        const bob = l.lit ? Math.sin(elapsed * 2.0 + l.phase) * 0.055 : 0
        l.floatGroup.position.y = 0.46 + l.litAmount * 0.32 + bob
        l.floatGroup.rotation.y = l.litAmount * Math.sin(elapsed * 0.8 + l.phase) * 0.09

        // Emissive flare, ground light pool & pulsing halo ring
        const pulse = l.lit ? 0.88 + 0.12 * Math.sin(elapsed * 3.1 + l.phase) : 1
        l.coreMat.color.copy(lanternDormantCol).lerp(lanternAwakeCol, l.litAmount)
        l.coreMat.emissiveIntensity =
          (isDark ? 0.2 : 0.12) + l.litAmount * (isDark ? 2.55 : 1.85) * pulse
        l.poolMat.opacity = l.litAmount * (isDark ? 0.84 : 0.46) * pulse
        const ringScale = 0.85 + l.litAmount * (0.45 + 0.08 * Math.sin(elapsed * 2.5 + l.phase))
        l.ring.scale.setScalar(ringScale)
        l.ringMat.opacity = 0.06 + l.litAmount * (isDark ? 0.52 : 0.38)
      }

      // Smooth orb light settle after bell ring (+ Golden Sakura Orb transformation in Hanami Matsuri)
      const targetMatsuri = !isDark && matsuriActiveRef.current ? 1 : 0
      const matsuriLerp = matsuriCineActiveRef.current ? 0.08 : 0.045
      matsuriBlend += (targetMatsuri - matsuriBlend) * matsuriLerp
      if (Math.abs(targetMatsuri - matsuriBlend) < 0.004) matsuriBlend = targetMatsuri

      if (!isDark) {
        orbCoreMat.color.copy(orbBaseCoreCol).lerp(orbGoldCoreCol, matsuriBlend)
        orbCoreMat.emissive.copy(orbBaseCoreEmissive).lerp(orbGoldCoreEmissive, matsuriBlend)
        orbCageMat.color.copy(orbBaseCageCol).lerp(orbGoldCageCol, matsuriBlend)
        orbCageMat.emissive.copy(orbBaseCageEmissive).lerp(orbGoldCageEmissive, matsuriBlend)
        orbLight.color.copy(orbBaseLightCol).lerp(orbGoldLightCol, matsuriBlend)

        if (matsuriBlend > 0.01) {
          orbHaloGroup.visible = true
          orbHaloGroup.scale.setScalar(0.55 + matsuriBlend * 0.45)
          orbHaloGroup.rotation.y = elapsed * 0.85
          orbHaloGroup.rotation.z = Math.sin(elapsed * 0.7) * 0.2
          orbHaloRingMat.opacity = matsuriBlend * (0.68 + Math.sin(elapsed * 3.4) * 0.14)
          orbSparkMat.opacity = matsuriBlend * (0.82 + Math.sin(elapsed * 4.2) * 0.15)
          for (let i = 0; i < orbSparkNodes.length; i++) {
            const ang = (i / orbSparkNodes.length) * Math.PI * 2 + elapsed * 0.65
            orbSparkNodes[i].position.set(
              Math.cos(ang) * 0.49,
              Math.sin(elapsed * 2.4 + i) * 0.11,
              Math.sin(ang) * 0.49
            )
          }
          orbCoreMat.emissiveIntensity += matsuriBlend * (0.75 + Math.sin(elapsed * 3.2) * 0.12)
        } else {
          orbHaloGroup.visible = false
        }

        // Animate Sakura Matsuri floating sky lanterns gently rising & drifting
        if (matsuriBlend > 0.01 && skyLanternBodyMat && skyLanternRimMat && skyLanternFlameMat) {
          matsuriLanternsGroup.visible = true
          skyLanternBodyMat.opacity = matsuriBlend * 0.92
          skyLanternRimMat.opacity = matsuriBlend * 0.88
          skyLanternFlameMat.opacity = matsuriBlend * (0.78 + Math.sin(elapsed * 5.2) * 0.12)
          const slDt = Math.min(0.05, Math.max(0.008, elapsed - lastElapsed))
          for (let i = 0; i < skyLanterns.length; i++) {
            const sl = skyLanterns[i]
            sl.y += sl.speed * slDt * (0.45 + matsuriBlend * 0.75)
            if (sl.y > 14.5) sl.y = 0.9
            sl.group.position.set(
              sl.baseX + Math.sin(elapsed * 0.55 + sl.phase) * sl.swayAmp,
              sl.y,
              sl.baseZ + Math.cos(elapsed * 0.48 + sl.phase) * (sl.swayAmp * 0.8)
            )
            sl.group.rotation.y += sl.rotSpeed * slDt
          }
        } else {
          matsuriLanternsGroup.visible = false
        }
      }

      const baseInt =
        (orbAwakenedRef.current
          ? isDark ? 9.5 : 6.0
          : isDark ? 7.2 : 4.5) +
        matsuriBlend * 2.6
      orbLight.intensity += (baseInt - orbLight.intensity) * 0.06

      // Bell pendulum physics (swings front-to-back so it never clips the Torii pillar or screen)
      bellVel += -0.055 * bellAngle
      bellVel *= 0.96
      bellAngle += bellVel
      bellPivot.rotation.x = bellAngle

      // Animate bell resonance ring pulse
      const bellDt = Math.min(0.05, Math.max(0.008, elapsed - lastElapsed))
      if (bellPulseAge < 0.72) {
        bellPulseAge += bellDt
        const bp = Math.min(1, bellPulseAge / 0.72)
        const bEase = 1 - Math.pow(1 - bp, 3)
        bellPulseRing.scale.setScalar(1 + bEase * 2.4)
        bellRingMat.opacity = (1 - bp) * 0.75
        if (bp >= 1) bellPulseRing.visible = false
      }

      // Smoothly unfurl / retract the Video Screen Altar inside the Torii arch
      const targetScreenShow = screenRevealedRef.current ? 1 : 0
      screenRevealAnim += (targetScreenShow - screenRevealAnim) * (targetScreenShow === 1 ? 0.11 : 0.13)
      if (Math.abs(targetScreenShow - screenRevealAnim) < 0.004) {
        screenRevealAnim = targetScreenShow
      }
      if (screenRevealAnim <= 0.005) {
        screenFrame.visible = false
      } else {
        const sEase = 1 - Math.pow(1 - screenRevealAnim, 3)
        screenFrame.visible = true
        screenFrame.position.y = 3.25 + (2.05 - 3.25) * sEase
        screenFrame.scale.set(0.92 + 0.08 * sEase, Math.max(0.03, sEase), 1)
      }

      // Update screen texture: instant JPEG poster while idle -> live VideoTexture when playing!
      const dt = Math.min(0.05, Math.max(0.001, elapsed - lastElapsed))
      lastElapsed = elapsed
      const vid = videoRef.current
      const showLiveVideo =
        Boolean(vid && videoTex && vid.src && vid.readyState >= 2) &&
        (isIntroPlayingRef.current || !posterImgLoaded)

      if (showLiveVideo && vid && videoTex) {
        if (screenMat.map !== videoTex) {
          screenMat.color.setHex(0xffffff)
          screenMat.map = videoTex
          screenMat.needsUpdate = true
          videoFrameDirtyRef.current = true
          lastUploadedVideoTime = -1
        }
        if (!vid.paused) {
          // Upload to GPU ONLY when the 24fps video actually advances to a new frame (huge perf win!)
          if (Math.abs(vid.currentTime - lastUploadedVideoTime) > 0.018) {
            lastUploadedVideoTime = vid.currentTime
            videoTex.needsUpdate = true
          }
        } else if (videoFrameDirtyRef.current) {
          videoTex.needsUpdate = true
          if (!vid.seeking) videoFrameDirtyRef.current = false
        }
      } else if (posterImgLoaded && posterTex) {
        if (screenMat.map !== posterTex) {
          screenMat.color.setHex(0xffffff)
          screenMat.map = posterTex
          screenMat.needsUpdate = true
        }
      }

      const targetReveal =
        posterImgLoaded || (posterSettledRef.current && videoReadyRef.current) ? 1 : 0
      const revealStep = Math.min(0.11, dt * 2.6)
      if (Math.abs(targetReveal - videoReveal) > 0.002) {
        videoReveal += (targetReveal - videoReveal) * Math.max(revealStep, 0.055)
        if (Math.abs(targetReveal - videoReveal) <= 0.004) videoReveal = targetReveal
      }
      // Smooth cubic ease-out dissolve for the veil over the anime portrait
      const easedReveal = 1 - Math.pow(1 - videoReveal, 3)
      if (easedReveal < 0.996) {
        veilPlane.visible = true
        veilMat.opacity = 1 - easedReveal
        placeholder.draw(elapsed)
        placeholderTex.needsUpdate = true
      } else {
        veilPlane.visible = false
      }

      // ── Chōzubachi Basin Animation: proximity prompt checks Player in Walk mode (or Orb otherwise) ──
      const checkerX = cameraModeRef.current === "walk" ? walkPos.x : orbGroup.position.x
      const checkerZ = cameraModeRef.current === "walk" ? walkPos.z : orbGroup.position.z
      const basinDist = Math.hypot(checkerX - basinX, checkerZ - basinZ)
      const isNearNow = basinDist < 3.2 && !drainingFinal
      if (isNearNow !== lastNearBasinState) {
        lastNearBasinState = isNearNow
        setNearBasin(isNearNow)
      }

      // Gentle breathing pulse on the outer clearing beacon ring
      beaconRingMat.opacity = drainingFinal
        ? 0.65
        : isNearNow
          ? 0.48 + Math.sin(elapsed * 4.0) * 0.14
          : 0.24 + Math.sin(elapsed * 2.2) * 0.1

      // Smooth water height drain lerp + subtle surface shimmer
      waterCurrentY += (waterTargetY - waterCurrentY) * 0.08
      waterDisc.position.y = waterCurrentY
      waterDisc.visible = waterCurrentY > waterEmptyY + 0.008

      // Reveal glowing carved 影 seal brighter as water empties
      const drainRatio = 1 - Math.min(1, Math.max(0, (waterCurrentY - waterEmptyY) / (waterFullY - waterEmptyY)))
      sealFlareMat.opacity = drainingFinal
        ? 0.68 + Math.sin(elapsed * 8.0) * 0.18
        : drainRatio * 0.35

      // Multi-stage Bamboo Ladle (Hishaku) scoop & pour animation (~1.05s)
      const frameDt = Math.min(0.05, Math.max(0.008, elapsed - lastElapsed))
      if (scoopAnim >= 0) {
        scoopAnim += frameDt * 0.96
        if (scoopAnim < 0.28) {
          // 1. Lift & dip smoothly down into water
          const p = scoopAnim / 0.28
          const ease = p * p * (3 - 2 * p)
          ladlePivot.position.y = 0.94 + Math.sin(ease * Math.PI) * 0.18 - ease * 0.14
          ladlePivot.rotation.z = ease * 0.42
          ladlePivot.rotation.x = ease * 0.15
          ladleWaterBlob.visible = false
        } else if (scoopAnim < 0.48) {
          // 2. Cup dips inside water & fills
          const p = (scoopAnim - 0.28) / 0.2
          ladlePivot.position.y = 0.8 + Math.sin(p * Math.PI) * -0.05
          ladlePivot.rotation.z = 0.42 - p * 0.22
          ladleWaterBlob.visible = true
          ladleWaterBlob.scale.set(0.6 + p * 0.4, 0.3 + p * 0.2, 0.6 + p * 0.4)
        } else if (scoopAnim < 0.8) {
          // 3. Rise high & tilt outward pouring shimmering droplets onto stones
          const p = (scoopAnim - 0.48) / 0.32
          const ease = 1 - Math.pow(1 - p, 2)
          ladlePivot.position.y = 0.8 + ease * 0.56
          ladlePivot.rotation.z = 0.2 - ease * 0.72
          ladlePivot.rotation.x = 0.15 + Math.sin(p * Math.PI) * 0.35
          if (!dropBurstDone && p > 0.25) {
            dropBurstDone = true
            waterDrops.forEach((d, idx) => {
              const spread = (idx / waterDrops.length) * Math.PI * 0.8 - 0.4
              d.mesh.visible = true
              d.mesh.position.set(-0.35, 1.24, 0.22)
              d.vx = -0.8 - Math.random() * 0.7
              d.vy = 0.9 + Math.random() * 0.9
              d.vz = Math.sin(spread) * 0.9
              d.life = 1
            })
          }
          if (p > 0.65) ladleWaterBlob.visible = false
        } else if (scoopAnim < 1.0) {
          // 4. Settle smoothly back across the stone rim
          const p = (scoopAnim - 0.8) / 0.2
          const ease = 1 - Math.pow(1 - p, 2)
          ladlePivot.position.y = 1.36 - ease * 0.42
          ladlePivot.rotation.z = -0.52 * (1 - ease)
          ladlePivot.rotation.x = 0.15 * (1 - ease)
          ladleWaterBlob.visible = false
        } else {
          scoopAnim = -1
          ladlePivot.position.y = 0.94
          ladlePivot.rotation.set(0, 0.35, 0)
          ladleWaterBlob.visible = false
        }
      }

      // Animate pouring water droplets with gravity
      for (let i = 0; i < waterDrops.length; i++) {
        const d = waterDrops[i]
        if (d.life > 0) {
          d.life -= frameDt * 1.65
          d.vy -= frameDt * 5.2
          d.mesh.position.x += d.vx * frameDt
          d.mesh.position.y += d.vy * frameDt
          d.mesh.position.z += d.vz * frameDt
          d.mesh.scale.setScalar(Math.max(0.01, d.life))
          if (d.life <= 0 || d.mesh.position.y < 0.05) {
            d.life = 0
            d.mesh.visible = false
          }
        }
      }

      // Animate expanding water surface ripple ring
      if (rippleAge < 0.85) {
        rippleAge += frameDt
        const rp = Math.min(1, rippleAge / 0.85)
        const ease = 1 - Math.pow(1 - rp, 2.4)
        waterRipple.scale.setScalar(0.5 + ease * 2.9)
        waterRippleMat.opacity = (1 - rp) * 0.8
        if (rp >= 1) waterRipple.visible = false
      }

      // Dynamic Camera Target: Matsuri Cinematic -> Drain Warp -> First-Person Walk -> Follow Orb -> Sanctuary
      if (!isDark && matsuriCineAge >= 0) {
        matsuriCineAge += dt

        if (matsuriCineAge < 1.95) {
          // Act 1: Dramatic pull toward the ringing Suzu bell & vermilion Torii arch
          const p = matsuriCineAge / 1.95
          const ease = p * p * (3 - 2 * p)
          camTargetGoal.set(
            0.75 + 0.95 * ease,
            2.32 + 0.24 * ease,
            -0.85 - 0.45 * ease
          )
          sphericalTarget.theta = 0.14 + 0.24 * ease
          sphericalTarget.phi = 1.38 + 0.06 * ease
          sphericalTarget.radius = 7.4 - 2.1 * ease
        } else if (matsuriCineAge < 3.95) {
          // Act 2: Sweeping orbit to the transforming Golden Sakura Spirit Orb
          if (!matsuriCineChime2) {
            matsuriCineChime2 = true
            playZenSound("chime", false)
            orbLight.intensity = 17
          }
          const c2 = "The Spirit Orb awakens in golden bloom…"
          if (matsuriCineCaptionLast !== c2) {
            matsuriCineCaptionLast = c2
            setMatsuriCineCaption(c2)
          }
          const p = (matsuriCineAge - 1.95) / 2.0
          const ease = p * p * (3 - 2 * p)
          camTargetGoal.set(
            orbGroup.position.x,
            orbGroup.position.y + 0.14,
            orbGroup.position.z
          )
          sphericalTarget.theta = 0.38 - 0.96 * ease
          sphericalTarget.phi = 1.44 - 0.14 * ease
          sphericalTarget.radius = 5.3 - 1.75 * ease
        } else if (matsuriCineAge < MATSURI_CINE_DURATION) {
          // Act 3: Rising panoramic reveal of the Sakura Matsuri Sky Lantern festival
          if (!matsuriCineChime3) {
            matsuriCineChime3 = true
            playZenSound("matsuri", false)
          }
          const c3 = "Lanterns rise above Hanakage — your blessing is complete."
          if (matsuriCineCaptionLast !== c3) {
            matsuriCineCaptionLast = c3
            setMatsuriCineCaption(c3)
          }
          const p = (matsuriCineAge - 3.95) / (MATSURI_CINE_DURATION - 3.95)
          const ease = 1 - Math.pow(1 - p, 2.4)
          camTargetGoal.set(
            orbGroup.position.x * (1 - ease),
            (orbGroup.position.y + 0.14) * (1 - ease) + 3.15 * ease,
            orbGroup.position.z * (1 - ease) - 0.8 * ease
          )
          sphericalTarget.theta = -0.58 + 1.0 * ease
          sphericalTarget.phi = 1.3 - 0.14 * ease
          sphericalTarget.radius = 3.55 + 8.6 * ease
        } else {
          finishMatsuriCine()
        }

        // Extra-silky camera interpolation for cinematic sweeps
        camTarget.lerp(camTargetGoal, 0.085)
        spherical.theta += (sphericalTarget.theta - spherical.theta) * 0.085
        spherical.phi += (sphericalTarget.phi - spherical.phi) * 0.085
        spherical.radius += (sphericalTarget.radius - spherical.radius) * 0.085

        camera.position.set(
          camTarget.x + spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta),
          camTarget.y + spherical.radius * Math.cos(spherical.phi),
          camTarget.z + spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta)
        )
        camera.lookAt(camTarget)
      } else if (cameraModeRef.current === "walk" && !cutsceneActiveRef.current && !drainingFinal) {
        walkYaw += (walkYawTarget - walkYaw) * 0.14
        walkPitch += (walkPitchTarget - walkPitch) * 0.14
        const headBob = isWalkingNow ? Math.sin(walkBobPhase) * 0.048 : Math.sin(elapsed * 1.4) * 0.012
        camera.position.set(walkPos.x, walkEyeY + headBob, walkPos.z)
        const lookCosP = Math.cos(walkPitch)
        camera.lookAt(
          walkPos.x - Math.sin(walkYaw) * lookCosP * 5.0,
          walkEyeY + headBob + Math.sin(walkPitch) * 5.0,
          walkPos.z - Math.cos(walkYaw) * lookCosP * 5.0
        )
      } else {
        if (!cutsceneActiveRef.current && !drainingFinal) {
          if (cameraModeRef.current === "orb") {
            camTargetGoal.set(
              orbGroup.position.x,
              0.95,
              orbGroup.position.z
            )
          } else {
            // Kuil (Sanctuary) mode: orbit strictly around the shrine center, independent of the orb
            camTargetGoal.copy(defaultTarget)
          }
        }

        // Smooth damped camera orbit & cutscene focus zoom
        camTarget.lerp(camTargetGoal, cameraModeRef.current === "orb" ? 0.095 : 0.065)
        spherical.theta += (sphericalTarget.theta - spherical.theta) * 0.065
        spherical.phi += (sphericalTarget.phi - spherical.phi) * 0.065
        spherical.radius += (sphericalTarget.radius - spherical.radius) * 0.065

        camera.position.set(
          camTarget.x + spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta),
          camTarget.y + spherical.radius * Math.cos(spherical.phi),
          camTarget.z + spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta)
        )
        camera.lookAt(camTarget)
      }

      // ── Tahap 3: Yūrei Guardian Oni Patrol, Stride, Aggro Gaze & Subtle Tension Dimming ──
      if (isDark) {
        // Subtle unannounced lighting drop during rings 15–19 (psychological dread!)
        const dreadRatio =
          !oniActiveRef.current && bellRingsRef.current >= 15 && bellRingsRef.current < ONI_BELL_TARGET
            ? (bellRingsRef.current - 14) / 5
            : 0
        const targetExposure = 1.4 - dreadRatio * 0.52
        renderer.toneMappingExposure += (targetExposure - renderer.toneMappingExposure) * 0.06

        if (oniShakeAge < 1.05) {
          oniShakeAge += dt
          const decay = Math.max(0, 1 - oniShakeAge / 1.05)
          const mag = oniShakePower * decay * decay
          camera.position.x += (Math.random() - 0.5) * mag
          camera.position.y += (Math.random() - 0.5) * mag
          camera.position.z += (Math.random() - 0.5) * mag * 0.5
        }

        const targetOni = oniActiveRef.current ? 1 : 0
        oniPresence += (targetOni - oniPresence) * (targetOni === 1 ? 0.06 : 0.04)
        if (Math.abs(targetOni - oniPresence) < 0.004) oniPresence = targetOni

        if (oniPresence > 0.01) {
          oniGroup.visible = true
          // Advance patrol orbit around the shrine perimeter (pausing briefly when watching the bell)
          let strideSpeed = 0
          if (oniPauseTimer > 0) {
            oniPauseTimer -= dt
          } else {
            oniPatrolAngle += dt * 0.58
            strideSpeed = 1
            // Pause briefly when approaching the Suzu bell sector
            if (Math.abs(Math.sin(oniPatrolAngle + 0.35)) < 0.012) {
              oniPauseTimer = 0.9
            }
          }
          const patrolR = 4.45
          const ox = Math.cos(oniPatrolAngle) * patrolR
          const oz = Math.sin(oniPatrolAngle) * patrolR - 0.45
          const sinkY = (1 - oniPresence) * -2.2
          oniGroup.position.set(ox, sinkY, oz)

          // Turn to face walk tangent, or snap menacingly toward camera when aggroed
          if (oniAggroAge < 1.8) {
            oniAggroAge += dt
            const lookAng = Math.atan2(camera.position.x - ox, camera.position.z - oz)
            oniGroup.rotation.y += (lookAng - oniGroup.rotation.y) * 0.14
          } else {
            const tx = -Math.sin(oniPatrolAngle)
            const tz = Math.cos(oniPatrolAngle)
            const moveAng = Math.atan2(tx, tz)
            const diff = Math.atan2(Math.sin(moveAng - oniGroup.rotation.y), Math.cos(moveAng - oniGroup.rotation.y))
            oniGroup.rotation.y += diff * 0.09
          }

          // Heavy menacing gait bob & swaying tattered robes / spiked Kanabō
          const gait = Math.sin(elapsed * 4.8)
          oniBodyPivot.position.y = strideSpeed * Math.abs(gait) * 0.1
          oniBodyPivot.rotation.z = strideSpeed * Math.sin(elapsed * 2.4) * 0.055
          if (oniRightArmPivot) {
            oniRightArmPivot.rotation.x =
              oniAggroAge < 1.0
                ? -0.85 + Math.sin(oniAggroAge * 14) * 0.18
                : strideSpeed * gait * 0.24 - 0.15
          }
          if (oniLeftArmPivot) {
            oniLeftArmPivot.rotation.x = strideSpeed * -gait * 0.28
          }
          for (let i = 0; i < oniSkirtStrips.length; i++) {
            oniSkirtStrips[i].rotation.x = 0.22 + Math.sin(elapsed * 3.6 + i) * 0.12
          }

          const eyeFlare = oniAggroAge < 1.2 ? 1.0 : 0.72 + Math.sin(elapsed * 4.2) * 0.22
          if (oniLeftEyeMat) oniLeftEyeMat.opacity = oniPresence * eyeFlare
          if (oniRightEyeMat) oniRightEyeMat.opacity = oniPresence * eyeFlare
          if (oniAuraMat && oniAuraRing) {
            oniAuraMat.opacity = oniPresence * (0.42 + Math.sin(elapsed * 3.0) * 0.16)
            const aScale = 0.92 + Math.sin(elapsed * 2.4) * 0.14 + (oniAggroAge < 1.0 ? 0.35 : 0)
            oniAuraRing.scale.setScalar(aScale)
          }
          if (oniLight) {
            oniLight.intensity = oniPresence * (oniAggroAge < 1.0 ? 18 : 10.5)
          }
        } else {
          oniGroup.visible = false
          if (oniLight) oniLight.intensity = 0
        }
      }

      // Animate gentle wind sway on trees/bamboo & low mist drift in dark mode
      for (let i = 0; i < swayingFoliage.length; i++) {
        const sf = swayingFoliage[i]
        sf.obj.rotation.z = sf.baseRotZ + Math.sin(elapsed * sf.speed + sf.phase) * sf.amp
        sf.obj.rotation.x = sf.baseRotX + Math.cos(elapsed * sf.speed * 0.7 + sf.phase) * (sf.amp * 0.5)
      }
      for (let i = 0; i < driftingMist.length; i++) {
        const dm = driftingMist[i]
        dm.obj.position.x = dm.baseX + Math.sin(elapsed * 0.35 + dm.phase) * 0.45
        dm.obj.position.z = dm.baseZ + Math.cos(elapsed * 0.28 + dm.phase) * 0.25
        const mat = dm.obj.material as THREE.MeshBasicMaterial
        mat.opacity = dm.baseOpacity + Math.sin(elapsed * 0.6 + dm.phase) * 0.05
      }

      // Animate subtle celestial pulse & slow drifting horizon clouds
      const celestialPulse = 1 + Math.sin(elapsed * 0.65) * 0.018
      celestialHalo.scale.set(celestialPulse, celestialPulse, 1)
      cloudRing.rotation.y += 0.00045

      // Animate drifting water caustics, mini-pond ripples, swaying Chōchin lanterns & weaving Fireflies / Onibi
      waterCausticsTex.offset.x = (elapsed * 0.032) % 1
      waterCausticsTex.offset.y = Math.sin(elapsed * 0.22) * 0.08
      for (let i = 0; i < pondRippleRings.length; i++) {
        const pr = pondRippleRings[i]
        const cyc = (elapsed * 0.36 + pr.phase) % 1
        const ease = 1 - Math.pow(1 - cyc, 2)
        pr.mesh.scale.setScalar(0.5 + ease * 4.4)
        pr.mat.opacity = (1 - cyc) * (isDark ? 0.46 : 0.38)
      }
      for (let i = 0; i < swayingChochin.length; i++) {
        const ch = swayingChochin[i]
        ch.obj.rotation.z = Math.sin(elapsed * 1.45 + ch.phase) * 0.075
        ch.obj.rotation.x = Math.cos(elapsed * 1.1 + ch.phase) * 0.045
      }
      const ffAttr = ffGeo.getAttribute("position") as THREE.BufferAttribute
      for (let i = 0; i < ffCount; i++) {
        const fm = ffMeta[i]
        const a = fm.ang + elapsed * fm.speed * 0.35
        const wobbleR = fm.rad + Math.sin(elapsed * 0.9 + fm.phase) * 0.85
        ffAttr.setXYZ(
          i,
          Math.cos(a) * wobbleR,
          fm.baseY + Math.sin(elapsed * 1.4 + fm.phase) * 0.42,
          Math.sin(a) * wobbleR
        )
      }
      ffAttr.needsUpdate = true

      // Animate floating particles (tumbling falling sakura petals / rising glowing embers)
      if (petalInst) {
        for (let i = 0; i < pCount; i++) {
          const pd = pData[i]
          pd.y -= speeds[i] * 0.95
          pd.x += Math.sin(elapsed * 0.85 + pd.phase) * 0.011 + 0.004
          pd.z += Math.cos(elapsed * 0.72 + pd.phase) * 0.006
          pd.rx += pd.vrx
          pd.ry += pd.vry
          if (pd.y < -0.25) {
            pd.y = 6.6
            pd.x = (i * 7.3) % 18 - 9
          }
          if (pd.x > 9.5) pd.x = -9.5
          instDummy.position.set(pd.x, pd.y, pd.z)
          instDummy.rotation.set(pd.rx, pd.ry, pd.rz)
          instDummy.scale.setScalar(pd.scale)
          instDummy.updateMatrix()
          petalInst.setMatrixAt(i, instDummy.matrix)
        }
        petalInst.instanceMatrix.needsUpdate = true
      } else {
        const attr = pGeo.getAttribute("position") as THREE.BufferAttribute
        for (let i = 0; i < pCount; i++) {
          let py = attr.getY(i) + speeds[i] * 0.9
          const px = attr.getX(i) + Math.sin(elapsed * 0.8 + i) * 0.006
          if (py > 6.5) py = -0.15
          attr.setY(i, py)
          attr.setX(i, px)
        }
        attr.needsUpdate = true
      }

      renderer.render(scene, camera)
      if (!readySignaled) {
        readySignaled = true
        onReadyRef.current?.()
      }
    }

    let readySignaled = false
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      if (drainWarpTimer) clearTimeout(drainWarpTimer)
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current)
        revealTimerRef.current = null
      }
      if (omamoriTimerRef.current) {
        clearTimeout(omamoriTimerRef.current)
        omamoriTimerRef.current = null
      }
      if (matsuriFlashTimerRef.current) {
        clearTimeout(matsuriFlashTimerRef.current)
        matsuriFlashTimerRef.current = null
      }
      if (oniJumpscareTimerRef.current) {
        clearTimeout(oniJumpscareTimerRef.current)
        oniJumpscareTimerRef.current = null
      }
      if (oniPhase2TimerRef.current) {
        clearTimeout(oniPhase2TimerRef.current)
        oniPhase2TimerRef.current = null
      }
      if (oniPhase3TimerRef.current) {
        clearTimeout(oniPhase3TimerRef.current)
        oniPhase3TimerRef.current = null
      }
      if (oniWarnTimerRef.current) {
        clearTimeout(oniWarnTimerRef.current)
        oniWarnTimerRef.current = null
      }
      matsuriCineActiveRef.current = false
      oniActiveRef.current = false
      renderer.domElement.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      renderer.domElement.removeEventListener("wheel", onWheel)
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("resize", onResize)
      pGeo.dispose()
      pMat.dispose()
      groundTex.dispose()
      outerFloorGeo.dispose()
      outerFloorMat.dispose()
      plaqueTex.dispose()
      placeholderTex.dispose()
      posterTex?.dispose()
      veilMat.dispose()
      screenMat.dispose()
      videoTex?.dispose()
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
    }
  }, [isDark, activePosterSrc, config.useWebGL, config.dpr, config.shadows, config.antialias, config.particleCount, config.enableFog])

  const handleLoadLocalVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setCustomVideoUrl(url)
    setHasRealVideo(true)
    playZenSound("chime", isDark)
  }

  const accent = isDark ? "#ef4444" : "#b23a2e"
  const accentText = isDark ? "#f87171" : "#8e2b20"
  const accentSoft = isDark ? "rgba(220,38,38,0.18)" : "rgba(178,58,46,0.12)"
  const borderCol = isDark ? "rgba(220,38,38,0.32)" : "rgba(178,58,46,0.28)"

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none"
      style={{
        background: isDark ? "#090508" : "#f4e8d6",
      }}
    >
      {/* Hidden/Source Video Element feeding the 3D WebGL Screen texture (preload metadata for fast open; instant JPG handles idle poster) */}
      <video
        ref={videoRef}
        src={activeVideoSrc}
        poster={activePosterSrc || undefined}
        muted={videoMuted}
        playsInline
        preload="auto"
        onLoadedData={(e) => {
          videoReadyRef.current = true
          setHasRealVideo(true)
          videoFrameDirtyRef.current = true
          if (!activePosterSrc && !isIntroPlaying && !posterSeekedRef.current) {
            seekToPoster(e.currentTarget)
          }
        }}
        onCanPlay={(e) => {
          videoReadyRef.current = true
          setHasRealVideo(true)
          videoFrameDirtyRef.current = true
          if (!activePosterSrc && !isIntroPlaying && !posterSeekedRef.current) {
            seekToPoster(e.currentTarget)
          }
        }}
        onSeeked={() => {
          videoReadyRef.current = true
          posterSettledRef.current = true
          videoFrameDirtyRef.current = true
        }}
        onTimeUpdate={(e) => {
          if (!isIntroPlaying) return
          const t = e.currentTarget.currentTime
          // Only re-render React when subtitle cue actually changes (avoids heavy 7K-line re-renders during playback!)
          const cues = INTRO_SUBTITLES[isDark ? "yurei" : "hanami"]
          const prevIdx = cues.findIndex((c) => videoTime >= c.start && videoTime < c.end)
          const nextIdx = cues.findIndex((c) => t >= c.start && t < c.end)
          if (prevIdx !== nextIdx || t < 0.25) setVideoTime(t)
        }}
        onEnded={(e) => {
          const vid = e.currentTarget
          vid.pause()
          setIsIntroPlaying(false)
          setVideoTime(0)
          setVideoMuted(true)
          if (!activePosterSrc) seekToPoster(vid)
          focusScreenRef.current?.(false)
        }}
        onError={() => {
          videoReadyRef.current = false
          if (!activePosterSrc) setHasRealVideo(false)
        }}
        className={
          config.useWebGL && !webglError
            ? "absolute -left-[9999px] top-0 w-px h-px opacity-0 pointer-events-none"
            : "absolute inset-0 w-full h-full object-cover opacity-85"
        }
        style={
          config.useWebGL && !webglError
            ? undefined
            : { display: hasRealVideo ? "block" : "none" }
        }
      />

      {/* Hidden file input so user can preview local MP4 on the 3D screen anytime */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/webm"
        className="hidden"
        onChange={handleLoadLocalVideo}
      />

      {/* 3D WebGL Canvas OR Low-Spec 2.5D Fallback */}
      {config.useWebGL && !webglError ? (
        <div ref={mountRef} className="absolute inset-0 w-full h-full" />
      ) : (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center"
          style={{
            background: isDark
              ? "radial-gradient(ellipse at 50% 42%, #240d14 0%, #090508 75%)"
              : "radial-gradient(ellipse at 50% 42%, #fdf7ea 0%, #eadbc4 78%)",
          }}
        >
          {!hasRealVideo && (
            <img
              src={isDark ? "/images/courtyard/torii-yurei.png" : "/images/courtyard/torii-hanami.png"}
              alt="Torii Sanctuary Lite Mode"
              className="w-56 sm:w-72 h-auto object-contain mb-4 transition-transform duration-500 hover:scale-105 cursor-pointer"
              draggable={false}
              onClick={() => {
                playZenSound(isDark ? "gong" : "chime", isDark)
                setBellRings((r) => r + 1)
              }}
            />
          )}
          <span className="relative z-10 text-[11px] font-mono uppercase tracking-widest opacity-80 px-3 py-1 rounded-full border backdrop-blur-md"
            style={{
              color: accentText,
              borderColor: borderCol,
              background: isDark ? "rgba(12,7,10,0.65)" : "rgba(255,250,242,0.72)",
            }}
          >
            Lite Mode (2.5D) Active · Switch graphics in header for full 3D WebGL
          </span>
        </div>
      )}

      {/* ── Opening Title Card (shows briefly for ~3.2s or when HUD pinned via H, keeping the 3D sky clean!) ── */}
      {(() => {
        const showTitle =
          !matsuriCineActive &&
          oniScarePhase === "idle" &&
          (introBannerVisible || hudPinned)
        return (
          <div
            className="absolute left-4 z-10 rounded-2xl border p-3.5 sm:p-4 backdrop-blur-md max-w-[270px] sm:max-w-xs transition-all duration-500"
            style={{
              top: topChromeVisible ? "76px" : "16px",
              borderColor: borderCol,
              background: isDark ? "rgba(12, 7, 10, 0.72)" : "rgba(255, 250, 242, 0.78)",
              opacity: showTitle ? 1 : 0,
              transform: showTitle ? "translate3d(0, 0, 0)" : "translate3d(-12px, -8px, 0)",
              pointerEvents: showTitle ? "auto" : "none",
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <div className="inline-flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-widest mb-1" style={{ color: accentText }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: accent }} />
              <span>{isDark ? "3D Yūrei Sanctuary" : "3D Hanami Sanctuary"}</span>
            </div>
            <h2 className="hanakage-heading text-xl sm:text-2xl font-bold leading-tight" style={{ color: "var(--text-primary)" }}>
              {loading ? "—" : profile?.name || "Hanakage"}
            </h2>
            <p className="text-[11px] font-mono opacity-75 mt-0.5 truncate" style={{ color: accentText }}>
              {profile?.title || "Interface Designer & Developer"}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => onWarp("projects")}
                className="px-2 py-0.5 rounded-md border cursor-pointer hover:scale-105 transition-transform"
                style={{ borderColor: borderCol, background: accentSoft, color: accentText }}
              >
                卷 {projects.length} Works
              </button>
              <button
                type="button"
                onClick={() => onWarp("skills")}
                className="px-2 py-0.5 rounded-md border cursor-pointer hover:scale-105 transition-transform"
                style={{ borderColor: borderCol, background: accentSoft, color: accentText }}
              >
                印 {skills.length} Arts
              </button>
              <button
                type="button"
                onClick={() => onWarp("experience")}
                className="px-2 py-0.5 rounded-md border cursor-pointer hover:scale-105 transition-transform"
                style={{ borderColor: borderCol, background: accentSoft, color: accentText }}
              >
                歩 {experiences.length} Steps
              </button>
            </div>
          </div>
        )
      })()}

      {/* ── Dedicated Left-Side Collapsible RPG Quest Log (guides player through every secret!) ── */}
      {(() => {
        if (matsuriCineActive || oniScarePhase !== "idle" || isIntroPlaying) return null
        const titleShowing = introBannerVisible || hudPinned
        if (titleShowing && !hudPinned) return null

        const quests = [
          {
            id: "bell-screen",
            title: "Unseal the Intro Screen",
            desc: "Ring the golden Suzu bell on the Torii gate 5×",
            done: screenUnlockedOnce,
            progress: screenUnlockedOnce ? "5/5" : `${Math.min(5, bellRings)}/5`,
          },
          {
            id: "awaken-orb",
            title: "Awaken the Spirit Orb",
            desc: "Click the glowing Orb on the left lotus pedestal",
            done: orbAwakened || litLanternCount > 0,
            progress: orbAwakened || litLanternCount > 0 ? "1/1" : "0/1",
          },
          {
            id: "lanterns",
            title: "Light 6 Spirit Lanterns",
            desc: "Guide the Orb (WASD / click floor) to outer lanterns",
            done: litLanternCount >= 6,
            progress: `${litLanternCount}/6`,
          },
          {
            id: "basin",
            title: "Follow the Secret Path (影)",
            desc: "Press V → Walk right-front trail & drain basin ×3",
            done: waterLeft === 0 || basinDraining,
            progress: `${Math.min(3, 3 - waterLeft)}/3`,
            action: () => setCameraModeRef.current("walk"),
            actionLabel: cameraMode === "walk" ? "Walking" : "Go Walk",
          },
          {
            id: "secret",
            title: isDark
              ? oniActive
                ? "The Guardian Awakens"
                : "Whispers of the Bell"
              : omamoriUnlocked || matsuriActive
                ? "Sakura Matsuri · 桜守"
                : "Secret of the Bell",
            desc: isDark
              ? oniActive
                ? "Patrolling the Suzu bell — light 6/6 or click 鎮"
                : "Rumor: the bell remembers every single chime…"
              : omamoriUnlocked || matsuriActive
                ? "20× blessing unlocked — replay anytime from 桜守"
                : "Keep ringing the Suzu bell to wake a hidden gift…",
            done: isDark ? oniActive : omamoriUnlocked || matsuriActive,
            progress: isDark
              ? oniActive
                ? "!"
                : "???"
              : omamoriUnlocked || matsuriActive
                ? "✓"
                : bellRings >= 10
                  ? `${Math.min(20, bellRings)}/20`
                  : "???",
          },
        ]

        const completedCount = quests.filter((q) => q.done).length
        const nextActiveId = quests.find((q) => !q.done)?.id ?? null
        const pct = Math.round((completedCount / quests.length) * 100)
        const questTop = topChromeVisible
          ? hudPinned
            ? "226px"
            : "76px"
          : hudPinned
            ? "166px"
            : "16px"

        return (
          <aside
            aria-label="Sanctuary Quest Log"
            className="absolute left-4 z-20 transition-all duration-300"
            style={{
              top: questTop,
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {!questOpen ? (
              <button
                type="button"
                onClick={() => {
                  setQuestOpen(true)
                  playZenSound("paper", isDark)
                }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border backdrop-blur-md shadow-lg text-[10px] font-mono font-bold cursor-pointer transition-all hover:scale-105"
                style={{
                  borderColor: completedCount === quests.length ? (isDark ? "#ef4444" : "#d97706") : borderCol,
                  background: isDark ? "rgba(12, 7, 10, 0.72)" : "rgba(255, 250, 242, 0.8)",
                  color: accentText,
                }}
                title="Open Sanctuary Quests (Shortcut: Q)"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${nextActiveId ? "animate-pulse" : ""}`}
                  style={{ background: completedCount === quests.length ? (isDark ? "#f87171" : "#d97706") : accent }}
                />
                <ScrollText className="w-3 h-3" />
                <span>Quests {completedCount}/{quests.length}</span>
              </button>
            ) : (
              <div
                className="w-[min(86vw,256px)] rounded-2xl border backdrop-blur-xl shadow-2xl overflow-hidden"
                style={{
                  borderColor: borderCol,
                  background: isDark ? "rgba(12, 7, 10, 0.78)" : "rgba(255, 250, 242, 0.84)",
                  boxShadow: isDark
                    ? "0 16px 36px rgba(0,0,0,0.65)"
                    : "0 12px 28px rgba(84,48,26,0.16)",
                  animation: "hanakage-chamber-enter 0.25s ease-out both",
                }}
              >
                {/* Header */}
                <div
                  className="flex items-center justify-between px-3 py-2 border-b"
                  style={{
                    borderColor: isDark ? "rgba(239,68,68,0.2)" : "rgba(178,58,46,0.16)",
                  }}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <ScrollText className="w-3.5 h-3.5 shrink-0" style={{ color: accentText }} />
                    <span
                      className="text-[10px] font-mono font-bold uppercase tracking-wider truncate"
                      style={{ color: accentText }}
                    >
                      Sanctuary Quests
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[9px] font-mono font-bold opacity-70" style={{ color: "var(--text-primary)" }}>
                      {completedCount}/{quests.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuestOpen(false)
                        playZenSound("paper", isDark)
                      }}
                      className="p-0.5 rounded-md opacity-65 hover:opacity-100 cursor-pointer transition-opacity"
                      title="Hide Quest Log (Shortcut: Q)"
                      aria-label="Hide Quest Log"
                      style={{ color: accentText }}
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Overall progress bar */}
                <div className="h-[2px] w-full" style={{ background: isDark ? "rgba(255,255,255,0.06)" : "rgba(178,58,46,0.1)" }}>
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      background: isDark
                        ? "linear-gradient(90deg, #dc2626, #f87171)"
                        : "linear-gradient(90deg, #b23a2e, #f59e0b)",
                    }}
                  />
                </div>

                {/* Quest items */}
                <ul className="p-2 space-y-1">
                  {quests.map((q) => {
                    const isActive = q.id === nextActiveId
                    return (
                      <li
                        key={q.id}
                        className="rounded-xl px-2 py-1.5 transition-colors"
                        style={{
                          background: isActive
                            ? isDark
                              ? "rgba(220,38,38,0.14)"
                              : "rgba(245,158,11,0.12)"
                            : "transparent",
                          border: isActive
                            ? `1px solid ${isDark ? "rgba(239,68,68,0.3)" : "rgba(217,119,6,0.28)"}`
                            : "1px solid transparent",
                          opacity: q.done ? 0.62 : 1,
                        }}
                      >
                        <div className="flex items-start gap-2">
                          <span
                            className={`mt-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 border ${
                              isActive ? "animate-pulse" : ""
                            }`}
                            style={{
                              borderColor: q.done || isActive ? accent : borderCol,
                              background: q.done ? accent : "transparent",
                              color: "#ffffff",
                            }}
                          >
                            {q.done ? (
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            ) : isActive ? (
                              <span className="w-1.5 h-1.5 rounded-full" style={{ background: accent }} />
                            ) : null}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`text-[10.5px] font-mono font-bold leading-tight ${
                                  q.done ? "line-through" : ""
                                }`}
                                style={{ color: isActive ? accentText : "var(--text-primary)" }}
                              >
                                {q.title}
                              </span>
                              <span
                                className="text-[9px] font-mono opacity-75 shrink-0"
                                style={{ color: accentText }}
                              >
                                {q.progress}
                              </span>
                            </div>
                            <p
                              className="text-[9.5px] leading-snug mt-0.5 opacity-75"
                              style={{ color: "var(--text-muted)" }}
                            >
                              {q.desc}
                            </p>
                            {q.action && !q.done && (
                              <button
                                type="button"
                                onClick={q.action}
                                className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[9px] font-mono font-bold cursor-pointer hover:scale-105 transition-transform"
                                style={{
                                  borderColor: borderCol,
                                  background: accentSoft,
                                  color: accentText,
                                }}
                              >
                                <Footprints className="w-2.5 h-2.5" />
                                <span>{q.actionLabel}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>

                {/* Completion Seal Banner once all 5/5 quests are complete */}
                {completedCount === quests.length && (
                  <div
                    className="mx-2 mt-2 px-2.5 py-2 rounded-xl border text-center"
                    style={{
                      borderColor: isDark ? "rgba(239,68,68,0.5)" : "rgba(217,119,6,0.45)",
                      background: isDark
                        ? "linear-gradient(135deg, rgba(127,29,29,0.42), rgba(24,10,16,0.72))"
                        : "linear-gradient(135deg, rgba(254,243,199,0.9), rgba(252,231,243,0.85))",
                    }}
                  >
                    <div
                      className="text-[10.5px] font-mono font-bold tracking-wide"
                      style={{ color: isDark ? "#fecaca" : "#92400e" }}
                    >
                      {isDark ? "鬼 Yūrei Survivor · 5/5" : "🌸 Hanami Master · 5/5"}
                    </div>
                    <p
                      className="text-[9px] mt-0.5 opacity-80"
                      style={{ color: isDark ? "#fca5a5" : "#7c2d12" }}
                    >
                      All sanctuary rituals discovered!
                    </p>
                  </div>
                )}

                {/* Compact dual-realm, shortcut & Restart Ritual footer */}
                <div
                  className="px-3 py-2 border-t text-[9px] font-mono leading-relaxed space-y-1.5"
                  style={{
                    borderColor: isDark ? "rgba(239,68,68,0.18)" : "rgba(178,58,46,0.14)",
                    color: "var(--text-muted)",
                  }}
                >
                  <div className="opacity-80">
                    <span style={{ color: accentText }}>V</span> cam ·{" "}
                    <span style={{ color: accentText }}>H</span> HUD ·{" "}
                    <span style={{ color: accentText }}>F</span> full ·{" "}
                    <span style={{ color: accentText }}>Q</span> hide
                  </div>
                  <div className="opacity-75">
                    {isDark
                      ? "☀ Switch to Hanami in Garden for a different world!"
                      : "🌙 Switch to Yūrei in Garden for a dark secret!"}
                  </div>

                  {!restartConfirmOpen ? (
                    <button
                      type="button"
                      onClick={() => {
                        setRestartConfirmOpen(true)
                        playZenSound("wood", isDark)
                      }}
                      className="w-full mt-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[9.5px] font-mono font-bold cursor-pointer transition-all hover:scale-[1.02]"
                      style={{
                        borderColor: completedCount === quests.length ? accent : borderCol,
                        background: completedCount === quests.length ? accentSoft : "transparent",
                        color: accentText,
                      }}
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      <span>Restart Ritual</span>
                    </button>
                  ) : (
                    <div
                      className="mt-1 p-2 rounded-lg border space-y-1.5"
                      style={{
                        borderColor: borderCol,
                        background: isDark ? "rgba(24,10,16,0.85)" : "rgba(255,250,240,0.92)",
                      }}
                    >
                      <div className="text-[9px] font-bold" style={{ color: accentText }}>
                        Replay from the beginning?
                      </div>
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => resetRitualRef.current(false)}
                          className="w-full px-2 py-1 rounded-md text-[9px] font-bold cursor-pointer transition-transform hover:scale-[1.02]"
                          style={{
                            background: accent,
                            color: "#ffffff",
                          }}
                        >
                          Replay (Keep 桜守 Badge)
                        </button>
                        <button
                          type="button"
                          onClick={() => resetRitualRef.current(true)}
                          className="w-full px-2 py-1 rounded-md border text-[9px] font-bold cursor-pointer transition-colors hover:bg-red-500/10"
                          style={{
                            borderColor: borderCol,
                            color: accentText,
                          }}
                        >
                          Full Reset (Clear Saved)
                        </button>
                        <button
                          type="button"
                          onClick={() => setRestartConfirmOpen(false)}
                          className="text-[8.5px] opacity-65 hover:opacity-100 cursor-pointer pt-0.5"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </aside>
        )
      })()}

      {/* ── Minimal Translucent Corner Toggles (HUD Pin + Fullscreen) — stays ultra-subtle so game world shines! ── */}
      {!matsuriCineActive && oniScarePhase === "idle" && (
        <div
          className="fixed top-3.5 right-4 z-20 flex items-center gap-1.5 transition-all duration-300"
          style={{
            opacity: topChromeVisible ? 0 : 0.62,
            pointerEvents: topChromeVisible ? "none" : "auto",
          }}
        >
          {onToggleHud && (
            <button
              type="button"
              onClick={onToggleHud}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[10px] font-mono font-bold backdrop-blur-md transition-all hover:opacity-100 hover:scale-105 cursor-pointer"
              style={{
                borderColor: borderCol,
                background: isDark ? "rgba(14, 9, 12, 0.65)" : "rgba(255, 250, 242, 0.72)",
                color: accentText,
              }}
              title="Toggle HUD & Navigation (Shortcut: H)"
            >
              {hudPinned ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              <span className="hidden sm:inline">HUD</span>
            </button>
          )}
          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="inline-flex items-center justify-center p-1.5 rounded-full border backdrop-blur-md transition-all hover:opacity-100 hover:scale-105 cursor-pointer"
              style={{
                borderColor: borderCol,
                background: isDark ? "rgba(14, 9, 12, 0.65)" : "rgba(255, 250, 242, 0.72)",
                color: accentText,
              }}
              title={isFullscreen ? "Exit Fullscreen (F)" : "Fullscreen (F)"}
              aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
            </button>
          )}
        </div>
      )}

      {/* ── Auto-Hide Top-Right Action Controls (slides in on top-edge hover, H key, or active Oni alert!) ── */}
      {(() => {
        const showControls =
          !matsuriCineActive &&
          oniScarePhase === "idle" &&
          (hudPinned || topChromeVisible || controlsHovered || codexOpen || (isDark && oniActive))
        return (
          <div
            onMouseEnter={() => setControlsHovered(true)}
            onMouseLeave={() => setControlsHovered(false)}
            className="absolute right-4 z-20 flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end transition-all duration-300"
            style={{
              top: topChromeVisible ? "76px" : "52px",
              opacity: showControls ? 1 : 0,
              transform: showControls ? "translate3d(0, 0, 0)" : "translate3d(12px, -8px, 0)",
              pointerEvents: showControls ? "auto" : "none",
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
        {config.useWebGL && !webglError && (
          <span
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[10px] font-mono backdrop-blur-md transition-all"
            style={{
              borderColor: litLanternCount === 6 ? accent : borderCol,
              background:
                litLanternCount === 6
                  ? accentSoft
                  : isDark
                    ? "rgba(18,10,12,0.75)"
                    : "rgba(255,250,242,0.82)",
              color: accentText,
              boxShadow:
                litLanternCount === 6
                  ? isDark
                    ? "0 0 14px rgba(239,68,68,0.35)"
                    : "0 0 14px rgba(245,178,56,0.35)"
                  : "none",
            }}
            title="Move the Guide Orb (WASD / drag) or click outer lanterns to awaken them"
          >
            🏮 {litLanternCount}/6
          </span>
        )}
        <span
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[10px] font-mono backdrop-blur-md transition-all"
          style={{
            borderColor:
              !isDark && matsuriActive
                ? "#d97706"
                : bellRings > 0 && bellRings % 5 === 0
                  ? accent
                  : borderCol,
            background:
              !isDark && matsuriActive
                ? "rgba(254, 243, 199, 0.9)"
                : bellRings > 0 && bellRings % 5 === 0
                  ? accentSoft
                  : isDark
                    ? "rgba(18,10,12,0.75)"
                    : "rgba(255,250,242,0.82)",
            color: !isDark && matsuriActive ? "#92400e" : accentText,
            boxShadow: !isDark && matsuriActive ? "0 0 14px rgba(245,158,11,0.35)" : "none",
          }}
          title="Ring the Suzu bell on the Torii gate 5× to reveal or hide the video screen"
        >
          🔔 {screenUnlockedOnce ? `×${bellRings}` : `${bellRings % 5}/5`}
        </span>

        {!isDark && omamoriUnlocked && (
          <button
            type="button"
            onClick={() => {
              setOmamoriJustUnlocked(false)
              setOmamoriModalOpen(true)
              playZenSound("paper", false)
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[10px] font-mono font-bold backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
            style={{
              borderColor: "#d97706",
              background: matsuriActive
                ? "linear-gradient(135deg, rgba(254,243,199,0.95), rgba(254,226,226,0.92))"
                : "rgba(255,248,232,0.9)",
              color: "#92400e",
              boxShadow: "0 0 14px rgba(245,158,11,0.28)",
            }}
            title="Open your collected Secret Sakura Omamori"
          >
            <Sparkles className="w-3 h-3" />
            <span>桜守</span>
          </button>
        )}

        {isDark && oniActive && (
          <button
            type="button"
            onClick={() => calmOniRef.current()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[10px] font-mono font-bold backdrop-blur-md transition-transform hover:scale-105 cursor-pointer animate-pulse"
            style={{
              borderColor: "#ef4444",
              background: "rgba(127, 29, 29, 0.72)",
              color: "#fecaca",
              boxShadow: "0 0 16px rgba(239,68,68,0.45)",
            }}
            title="Seal and appease the patrolling Guardian Oni"
          >
            <span>鎮</span>
            <span className="hidden sm:inline">Calm Oni</span>
          </button>
        )}

        {config.useWebGL && !webglError && (
          <div
            className="inline-flex items-center p-0.5 rounded-xl border backdrop-blur-md"
            style={{
              borderColor: borderCol,
              background: isDark ? "rgba(14,9,12,0.82)" : "rgba(255,250,242,0.88)",
            }}
            role="group"
            aria-label="Camera Mode (Shortcut: V)"
          >
            {(
              [
                { id: "sanctuary", label: "Kuil", icon: Compass, title: "Sanctuary Free Camera" },
                { id: "orb", label: "Orb", icon: Crosshair, title: "Follow Guide Orb" },
                { id: "walk", label: "Walk", icon: Footprints, title: "First-Person Walk Mode (walk to 影 basin)" },
              ] as const
            ).map(({ id, label, icon: Icon, title }) => {
              const active = cameraMode === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCameraModeRef.current(id)}
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer"
                  style={{
                    background: active ? accent : "transparent",
                    color: active ? "#ffffff" : accentText,
                    boxShadow: active
                      ? isDark
                        ? "0 0 12px rgba(239,68,68,0.38)"
                        : "0 0 10px rgba(178,58,46,0.28)"
                      : "none",
                  }}
                  title={`${title} (Shortcut: V)`}
                >
                  <Icon className="w-3 h-3" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              )
            })}
          </div>
        )}

        {config.useWebGL && !webglError && (
          <button
            type="button"
            onClick={() => {
              resetCamRef.current?.()
              playZenSound("wood", isDark)
            }}
            className="p-2 rounded-xl border backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
            style={{
              borderColor: borderCol,
              background: isDark ? "rgba(14,9,12,0.78)" : "rgba(255,250,242,0.85)",
              color: "var(--text-primary)",
            }}
            title="Reset Camera Angle"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setCodexOpen((o) => !o)
            playZenSound("paper", isDark)
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[10px] font-mono font-bold uppercase tracking-wider backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
          style={{
            borderColor: accent,
            background: accentSoft,
            color: accentText,
          }}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{codexOpen ? "Hide Bio" : "Codex"}</span>
        </button>
          </div>
        )
      })()}

      {/* ── Expandable Bio / Links Codex Overlay (now also holds Nameplate & Stats!) ── */}
      {codexOpen && (
        <div
          className="absolute right-4 bottom-20 z-20 w-[min(90vw,360px)] rounded-2xl border p-5 backdrop-blur-xl shadow-2xl space-y-3"
          style={{
            borderColor: borderCol,
            background: isDark ? "rgba(14, 9, 12, 0.92)" : "rgba(253, 246, 236, 0.94)",
            animation: "hanakage-chamber-enter 0.28s ease-out both",
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest block" style={{ color: accentText }}>
                Sanctuary Codex · {isDark ? "Yūrei" : "Hanami"}
              </span>
              <h3 className="hanakage-heading text-lg font-bold leading-tight mt-0.5" style={{ color: "var(--text-primary)" }}>
                {loading ? "—" : profile?.name || "Hanakage"}
              </h3>
              <p className="text-[10px] font-mono opacity-75 truncate" style={{ color: accentText }}>
                {profile?.title || "Interface Designer & Developer"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCodexOpen(false)}
              className="opacity-60 hover:opacity-100 cursor-pointer shrink-0"
              aria-label="Close codex"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => onWarp("projects")}
              className="px-2 py-0.5 rounded-md border cursor-pointer hover:scale-105 transition-transform"
              style={{ borderColor: borderCol, background: accentSoft, color: accentText }}
            >
              卷 {projects.length} Works
            </button>
            <button
              type="button"
              onClick={() => onWarp("skills")}
              className="px-2 py-0.5 rounded-md border cursor-pointer hover:scale-105 transition-transform"
              style={{ borderColor: borderCol, background: accentSoft, color: accentText }}
            >
              印 {skills.length} Arts
            </button>
            <button
              type="button"
              onClick={() => onWarp("experience")}
              className="px-2 py-0.5 rounded-md border cursor-pointer hover:scale-105 transition-transform"
              style={{ borderColor: borderCol, background: accentSoft, color: accentText }}
            >
              歩 {experiences.length} Steps
            </button>
          </div>
          <p className="hanakage-body-text text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {!loading && (isDark ? profile?.intro_dark : profile?.intro_light)}
          </p>
          <div className="flex flex-wrap gap-2 pt-2 border-t" style={{ borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(58,53,50,0.12)" }}>
            {profile?.github_url && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono"
                style={{ borderColor: borderCol, color: "var(--text-primary)" }}
              >
                <GithubMiniIcon className="w-3 h-3" /> GitHub
              </a>
            )}
            {profile?.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono"
                style={{ borderColor: borderCol, color: "var(--text-primary)" }}
              >
                <ExternalLink className="w-3 h-3" /> LinkedIn
              </a>
            )}
            {profile?.email && (
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono"
                style={{ borderColor: borderCol, color: "var(--text-primary)" }}
              >
                <Mail className="w-3 h-3" /> Email
              </a>
            )}
          </div>
        </div>
      )}

      {/* ── RPG Chōzubachi Water Quest Prompt (appears when near the front-right basin!) ── */}
      {(nearBasin || basinDraining) && !isIntroPlaying && config.useWebGL && !webglError && (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            disabled={basinDraining}
            onClick={() => scoopWaterRef.current()}
            className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border text-xs font-mono font-bold backdrop-blur-md shadow-xl transition-transform hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-90"
            style={{
              borderColor: accent,
              background: isDark ? "rgba(18, 8, 14, 0.9)" : "rgba(255, 250, 242, 0.95)",
              color: isDark ? "#ffe4e6" : "#2d1d17",
              boxShadow: isDark
                ? "0 8px 28px rgba(239,68,68,0.32)"
                : "0 8px 24px rgba(78,168,196,0.28)",
              animation: "hanakage-chamber-enter 0.22s ease-out both",
            }}
          >
            <span className="font-serif text-sm" style={{ color: accentText }}>影</span>
            <span>
              {basinDraining
                ? "Opening About Me..."
                : `Scoop Water (${waterLeft}/3) · Click or Press E`}
            </span>
            <span className="inline-flex items-center gap-1 ml-0.5" aria-hidden="true">
              {[0, 1, 2].map((pip) => (
                <span
                  key={pip}
                  className="w-2 h-2 rounded-full border transition-all duration-300"
                  style={{
                    borderColor: isDark ? "#f87171" : "#3a8da8",
                    background:
                      pip < waterLeft
                        ? isDark
                          ? "#ef4444"
                          : "#4ea8c4"
                        : "transparent",
                  }}
                />
              ))}
            </span>
          </button>
        </div>
      )}

      {/* ── Right-Edge Hover Shortcut Drawer (Unlocked only after ringing the Suzu bell 5×!) ── */}
      {screenUnlockedOnce && (
        <div
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 flex items-center"
          onMouseEnter={() => setShortcutsOpen(true)}
          onMouseLeave={() => setShortcutsOpen(false)}
        >
          {/* Thin subtle handle tab always resting cleanly on the right edge */}
          <div
            className="flex items-center justify-center w-6 h-16 rounded-l-xl border border-r-0 backdrop-blur-md cursor-pointer transition-opacity"
            style={{
              borderColor: borderCol,
              background: isDark ? "rgba(16, 9, 14, 0.78)" : "rgba(255, 250, 242, 0.86)",
              color: accentText,
              opacity: shortcutsOpen ? 1 : 0.72,
            }}
            title="Hover to reveal unlocked Sanctuary video shortcuts"
          >
            <span className="text-[11px] font-mono leading-none">{shortcutsOpen ? "›" : "‹"}</span>
          </div>

          {/* Sliding shortcut buttons */}
          <div
            className="flex flex-col gap-1.5 p-2 rounded-l-2xl border border-r-0 backdrop-blur-xl shadow-2xl overflow-hidden transition-all duration-300"
            style={{
              borderColor: borderCol,
              background: isDark ? "rgba(14, 8, 12, 0.9)" : "rgba(255, 250, 242, 0.94)",
              width: shortcutsOpen ? "158px" : "0px",
              paddingLeft: shortcutsOpen ? "8px" : "0px",
              paddingRight: shortcutsOpen ? "10px" : "0px",
              opacity: shortcutsOpen ? 1 : 0,
              pointerEvents: shortcutsOpen ? "auto" : "none",
            }}
          >
            <span
              className="text-[9px] font-mono font-bold uppercase tracking-widest px-1 whitespace-nowrap"
              style={{ color: accentText }}
            >
              Video Shortcuts
            </span>

            {canShowIntroControls && (
              <button
                type="button"
                onClick={handlePlayIntro}
                className="inline-flex items-center gap-2 px-2.5 py-2 rounded-xl border text-[10px] font-mono font-bold uppercase tracking-wider whitespace-nowrap transition-transform hover:scale-[1.03] cursor-pointer"
                style={{
                  borderColor: accent,
                  background: isIntroPlaying ? accent : accentSoft,
                  color: isIntroPlaying ? "#ffffff" : accentText,
                }}
              >
                {isIntroPlaying ? <Square className="w-3 h-3 fill-current shrink-0" /> : <Play className="w-3 h-3 fill-current shrink-0" />}
                <span>{isIntroPlaying ? "Stop Intro" : introPlayedOnce ? "Replay Intro" : "Play Intro"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const nextShow = !screenRevealedRef.current
                screenRevealedRef.current = nextShow
                setScreenRevealed(nextShow)
                if (!nextShow) stopIntroPlayback()
                playZenSound("wood", isDark)
              }}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-[10px] font-mono font-bold whitespace-nowrap transition-transform hover:scale-[1.03] cursor-pointer"
              style={{
                borderColor: borderCol,
                background: isDark ? "rgba(22,12,18,0.8)" : "rgba(255,252,246,0.9)",
                color: "var(--text-primary)",
              }}
            >
              <Film className="w-3 h-3 shrink-0" style={{ color: accentText }} />
              <span>{screenRevealed ? "Hide Screen" : "Show Screen"}</span>
            </button>

            {hasRealVideo && (
              <button
                type="button"
                onClick={() => {
                  const nextMuted = !videoMuted
                  setVideoMuted(nextMuted)
                  if (videoRef.current) videoRef.current.muted = nextMuted
                }}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-[10px] font-mono font-bold whitespace-nowrap transition-transform hover:scale-[1.03] cursor-pointer"
                style={{
                  borderColor: borderCol,
                  background: isDark ? "rgba(22,12,18,0.8)" : "rgba(255,252,246,0.9)",
                  color: "var(--text-primary)",
                }}
              >
                {videoMuted ? <VolumeX className="w-3 h-3 shrink-0" /> : <Volume2 className="w-3 h-3 shrink-0" />}
                <span>{videoMuted ? "Unmute" : "Mute"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-[10px] font-mono font-bold whitespace-nowrap transition-transform hover:scale-[1.03] cursor-pointer"
              style={{
                borderColor: borderCol,
                background: isDark ? "rgba(22,12,18,0.8)" : "rgba(255,252,246,0.9)",
                color: accentText,
              }}
            >
              <Film className="w-3 h-3 shrink-0" />
              <span>{customVideoUrl ? "Change Video" : "Preview Video"}</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Secret Omamori Collectible Card Modal (Hanami 20× Bell Blessing) ── */}
      {!isDark && omamoriModalOpen && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ background: "rgba(58, 36, 24, 0.34)" }}
          onClick={() => setOmamoriModalOpen(false)}
        >
          <div
            className="relative w-full max-w-xs rounded-[28px] border-2 p-5 text-center shadow-2xl overflow-hidden"
            style={{
              borderColor: "#d4a648",
              background: "linear-gradient(165deg, #fffaf0 0%, #fdecd7 55%, #fbe3e8 100%)",
              color: "#3b231d",
              boxShadow: "0 24px 60px rgba(146, 64, 14, 0.28), inset 0 0 0 1px rgba(255,255,255,0.8)",
              animation: "hanakage-chamber-enter 0.34s cubic-bezier(0.22, 1, 0.36, 1) both",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top close */}
            <button
              type="button"
              onClick={() => setOmamoriModalOpen(false)}
              className="absolute top-3.5 right-3.5 p-1 rounded-full opacity-60 hover:opacity-100 cursor-pointer"
              aria-label="Close Secret Omamori"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Knotted vermilion Omamori amulet graphic */}
            <div className="mx-auto mb-3 flex flex-col items-center">
              <div
                className="w-8 h-3 rounded-full border-2 mb-[-2px]"
                style={{ borderColor: "#b23a2e" }}
              />
              <div
                className="w-2.5 h-2.5 rounded-full z-10 mb-[-4px]"
                style={{ background: "#b23a2e" }}
              />
              <div
                className="w-20 h-24 rounded-t-2xl rounded-b-lg border-2 flex flex-col items-center justify-center shadow-lg relative"
                style={{
                  borderColor: "#d4a648",
                  background: "linear-gradient(180deg, #b23a2e 0%, #8e2b20 100%)",
                  boxShadow: "0 10px 22px rgba(178,58,46,0.34)",
                }}
              >
                <div
                  className="absolute inset-1.5 rounded-t-xl rounded-b-md border"
                  style={{ borderColor: "rgba(252,211,77,0.6)" }}
                />
                <span
                  className="text-3xl font-serif font-bold tracking-widest leading-none"
                  style={{ color: "#fef3c7", textShadow: "0 2px 8px rgba(0,0,0,0.35)" }}
                >
                  桜守
                </span>
                <span
                  className="text-[8px] font-mono uppercase tracking-[0.2em] mt-1"
                  style={{ color: "#fde68a" }}
                >
                  Sakura Charm
                </span>
              </div>
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-widest mb-2"
              style={{
                background: "rgba(217, 119, 6, 0.14)",
                color: "#92400e",
                border: "1px solid rgba(217,119,6,0.3)",
              }}
            >
              <Sparkles className="w-2.5 h-2.5" />
              <span>{omamoriJustUnlocked ? "Secret Discovered!" : "Collected Charm"}</span>
            </div>

            <h3 className="text-lg font-serif font-bold tracking-tight" style={{ color: "#7c2d12" }}>
              Hanami Matsuri Omamori
            </h3>

            <p className="mt-2 text-xs leading-relaxed" style={{ color: "#5c3b31" }}>
              “You rang the shrine bell 20 times and woke the sky lanterns! Thank you for staying curious and exploring every corner of my sanctuary.”
            </p>
            <p className="mt-1.5 text-[11px] font-serif italic" style={{ color: "#92400e" }}>
              — Mahesa Rahdintyo
            </p>

            {omamoriUnlockedAt && (
              <p className="mt-2 text-[9px] font-mono uppercase tracking-wider opacity-65">
                Blessed on {omamoriUnlockedAt}
              </p>
            )}

            <div className="mt-4 flex flex-col gap-2">
              {!matsuriActive ? (
                <button
                  type="button"
                  onClick={() => {
                    setOmamoriModalOpen(false)
                    startMatsuriCineRef.current()
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-transform hover:scale-[1.02]"
                  style={{
                    background: "linear-gradient(135deg, #b23a2e, #d97706)",
                    color: "#fffbeb",
                    boxShadow: "0 8px 20px rgba(178,58,46,0.28)",
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Play Matsuri Cinematic</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOmamoriModalOpen(false)
                    playZenSound("chime", false)
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-transform hover:scale-[1.02]"
                  style={{
                    background: "linear-gradient(135deg, #b23a2e, #d97706)",
                    color: "#fffbeb",
                    boxShadow: "0 8px 20px rgba(178,58,46,0.28)",
                  }}
                >
                  <span>Enjoy the Festival</span>
                </button>
              )}

              {matsuriActive && (
                <button
                  type="button"
                  onClick={() => {
                    setOmamoriModalOpen(false)
                    startMatsuriCineRef.current()
                  }}
                  className="text-[10px] font-mono font-bold underline underline-offset-4 opacity-80 hover:opacity-100 cursor-pointer"
                  style={{ color: "#92400e" }}
                >
                  Replay Matsuri Cinematic
                </button>
              )}

              {matsuriActive && (
                <button
                  type="button"
                  onClick={() => {
                    matsuriActiveRef.current = false
                    setMatsuriActive(false)
                    setOmamoriModalOpen(false)
                    playZenSound("wood", false)
                  }}
                  className="text-[10px] font-mono underline underline-offset-4 opacity-70 hover:opacity-100 cursor-pointer"
                  style={{ color: "#7c2d12" }}
                >
                  Return to calm daytime sky
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Tahap 3: Yūrei 20× Jumpscare (Blackout -> Heartbeat -> Full-Screen Horror Face Lunge + RGB Glitch) ── */}
      {isDark && oniScarePhase !== "idle" && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none overflow-hidden"
          style={{
            background: oniScarePhase === "blackout" ? "#000000" : "#070104",
            opacity: oniScarePhase === "fade" ? 0 : 1,
            transition: oniScarePhase === "fade" ? "opacity 0.42s ease-out" : "none",
          }}
        >
          {(oniScarePhase === "impact" || oniScarePhase === "fade") && (
            <>
              {/* Subtle crimson background strobe vignette */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle, rgba(185,28,28,0.52) 0%, rgba(12,0,4,0.92) 62%, #000000 100%)",
                }}
              />

              {/* Red chromatic ghost layer */}
              <img
                src="/images/gate/oni-jumpscare.jpg"
                alt=""
                aria-hidden="true"
                className="absolute w-full h-full object-cover select-none mix-blend-screen"
                style={{
                  filter: "grayscale(1) sepia(1) hue-rotate(-52deg) saturate(6) contrast(1.8)",
                  animation: "hanakage-oni-rgb-red 0.14s steps(2, end) infinite",
                }}
              />

              {/* Cyan chromatic ghost layer */}
              <img
                src="/images/gate/oni-jumpscare.jpg"
                alt=""
                aria-hidden="true"
                className="absolute w-full h-full object-cover select-none mix-blend-screen"
                style={{
                  filter: "grayscale(1) sepia(1) hue-rotate(140deg) saturate(4) contrast(1.8)",
                  animation: "hanakage-oni-rgb-cyan 0.17s steps(2, end) infinite",
                }}
              />

              {/* Main terrifying close-up Shiro Oni horror face lunging at viewer */}
              <img
                src="/images/gate/oni-jumpscare.jpg"
                alt="Cursed Oni"
                className="relative w-full h-full max-w-[92vh] object-contain select-none"
                style={{
                  animation: "hanakage-oni-lunge 0.96s cubic-bezier(0.18, 0.9, 0.25, 1) forwards",
                }}
              />

              {/* Horizontal VHS scanlines / tear bar */}
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 4px)",
                }}
              />

              {/* Flickering cursed kanji hallucinations */}
              <span
                className="absolute top-6 left-8 text-5xl sm:text-7xl font-serif font-bold select-none"
                style={{
                  color: "rgba(239,68,68,0.85)",
                  textShadow: "0 0 28px rgba(239,68,68,0.95)",
                  animation: "hanakage-oni-kanji-flicker 0.18s steps(2, end) infinite",
                }}
              >
                鬼
              </span>
              <span
                className="absolute bottom-8 right-10 text-5xl sm:text-7xl font-serif font-bold select-none"
                style={{
                  color: "rgba(220,38,38,0.82)",
                  textShadow: "0 0 28px rgba(220,38,38,0.95)",
                  animation: "hanakage-oni-kanji-flicker 0.15s steps(2, end) infinite",
                }}
              >
                死
              </span>
              <span
                className="absolute top-12 right-12 text-3xl sm:text-5xl font-serif font-bold select-none"
                style={{
                  color: "rgba(248,113,113,0.7)",
                  textShadow: "0 0 20px rgba(239,68,68,0.9)",
                  animation: "hanakage-oni-kanji-flicker 0.21s steps(2, end) infinite",
                }}
              >
                呪
              </span>
            </>
          )}
        </div>
      )}

      {isDark && oniWarnFlash && oniScarePhase === "idle" && (
        <div
          className="absolute inset-0 z-30 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(239,68,68,0) 35%, rgba(185,28,28,0.58) 100%)",
          }}
        />
      )}

      {/* ── Hanami Sakura Matsuri 3-Act Cinematic Letterbox & Caption Overlay ── */}
      {!isDark && (matsuriCineActive || matsuriFlash) && (
        <>
          {/* Warm golden opening bloom flash */}
          <div
            className="absolute inset-0 z-30 pointer-events-none transition-opacity duration-700"
            style={{
              background:
                "radial-gradient(circle at 58% 36%, rgba(255,248,214,0.88) 0%, rgba(253,186,116,0.45) 45%, rgba(251,207,232,0) 80%)",
              opacity: matsuriFlash ? 1 : 0,
            }}
          />

          {/* Top cinematic letterbox bar */}
          <div
            className="absolute inset-x-0 top-0 z-30 flex items-center justify-center pointer-events-none transition-transform duration-500"
            style={{
              height: "52px",
              background: "linear-gradient(180deg, rgba(38,20,14,0.92) 0%, rgba(38,20,14,0.72) 100%)",
              borderBottom: "1px solid rgba(252,211,77,0.28)",
              transform: matsuriCineActive ? "translateY(0)" : "translateY(-100%)",
            }}
          >
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em]" style={{ color: "#fde68a" }}>
              <Sparkles className="w-3 h-3" />
              <span>桜祭 · Sakura Matsuri Blessing</span>
              <Sparkles className="w-3 h-3" />
            </div>
          </div>

          {/* Bottom cinematic letterbox bar with poetic caption + skip button */}
          <div
            className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-center px-4 transition-transform duration-500"
            style={{
              height: "62px",
              background: "linear-gradient(0deg, rgba(38,20,14,0.94) 0%, rgba(38,20,14,0.76) 100%)",
              borderTop: "1px solid rgba(252,211,77,0.28)",
              transform: matsuriCineActive ? "translateY(0)" : "translateY(100%)",
            }}
          >
            {matsuriCineCaption && (
              <p
                key={matsuriCineCaption}
                className="text-center text-xs sm:text-sm font-serif italic tracking-wide pr-20 sm:pr-0"
                style={{
                  color: "#fef3c7",
                  animation: "hanakage-chamber-enter 0.45s ease-out both",
                }}
              >
                “{matsuriCineCaption}”
              </p>
            )}

            {matsuriCineActive && (
              <button
                type="button"
                onClick={() => skipMatsuriCineRef.current()}
                className="absolute right-4 inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[10px] font-mono uppercase tracking-wider cursor-pointer transition-colors hover:bg-amber-200/20"
                style={{
                  borderColor: "rgba(252,211,77,0.45)",
                  color: "#fde68a",
                  background: "rgba(255,255,255,0.06)",
                }}
              >
                <span>Skip</span>
                <span aria-hidden="true">›</span>
              </button>
            )}
          </div>
        </>
      )}

      {/* ── Idle Cutscene CTA (shows ONLY once the video screen has been revealed by the bell!) ── */}
      {screenRevealed && canShowIntroControls && !isIntroPlaying && !matsuriCineActive && (
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={handlePlayIntro}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-xs font-mono font-bold uppercase tracking-widest backdrop-blur-md shadow-xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              borderColor: accent,
              background: isDark ? "rgba(24, 9, 14, 0.88)" : "rgba(255, 249, 240, 0.94)",
              color: accentText,
              boxShadow: isDark
                ? "0 8px 28px rgba(239,68,68,0.28)"
                : "0 8px 24px rgba(178,58,46,0.2)",
            }}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{introPlayedOnce ? "Replay Intro" : "Play Intro"}</span>
          </button>
        </div>
      )}

      {/* ── Synced Voiced Intro Subtitles ── */}
      {activeSubtitle && (
        <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-20 pointer-events-none w-[min(92%,640px)] text-center">
          <p
            key={activeSubtitle}
            className="inline-block px-4 py-2 rounded-2xl border text-xs sm:text-sm md:text-base font-medium leading-snug backdrop-blur-md shadow-xl"
            style={{
              borderColor: borderCol,
              background: isDark ? "rgba(10, 5, 8, 0.82)" : "rgba(255, 250, 242, 0.88)",
              color: isDark ? "#ffe4e6" : "#2d1d17",
              animation: "hanakage-chamber-enter 0.25s ease-out both",
            }}
          >
            “{activeSubtitle}”
          </p>
        </div>
      )}

      {/* ── Bottom Control Hint Bar (auto-fades unless active event/hint or HUD pinned) ── */}
      {config.useWebGL && !webglError && !matsuriCineActive && oniScarePhase === "idle" && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-10 pointer-events-none max-w-[92%] transition-all duration-500"
          style={{
            bottom: hudPinned ? "86px" : "16px",
            opacity: orbHint || showIdleHint || hudPinned ? 1 : 0,
            transform: `translate(-50%, ${orbHint || showIdleHint || hudPinned ? "0px" : "8px"})`,
          }}
        >
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[10px] font-mono backdrop-blur-md truncate"
            style={{
              borderColor: borderCol,
              background: isDark ? "rgba(12, 7, 10, 0.72)" : "rgba(255, 250, 242, 0.8)",
              color: accentText,
            }}
          >
            <Move className="w-3 h-3 shrink-0" />
            <span>
              {orbHint ||
                (cameraMode === "walk"
                  ? "First-Person Walk · WASD / click path · Drag: look · H: HUD · F: Fullscreen"
                  : !screenUnlockedOnce
                    ? `Ring Suzu bell (${bellRings % 5}/5) · Drag: orbit · H: HUD · F: Fullscreen`
                    : !orbAwakened
                      ? "Click Spirit Orb to awaken · Press H to toggle HUD"
                      : cameraMode === "orb"
                        ? "Follow Orb · WASD moves light · H: HUD · V: Walk"
                        : "Click floor/lanterns: move orb · Press H for menus")}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
