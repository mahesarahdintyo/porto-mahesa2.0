"use client"

import React, { useState, useEffect, useRef, useCallback } from "react"
import { useHanakageTheme } from "./theme-provider"
import { playZenSound } from "@/lib/sound"
import { Maximize2, Minimize2, X } from "lucide-react"
import {
  AboutChamber,
  ExperienceChamber,
  ProjectsChamber,
  SkillsChamber,
  ContactChamber,
} from "./shrine-chambers"
import { SanctuaryHome3D } from "./sanctuary-home-3d"
import { GraphicsSettingsToggle } from "./graphics-settings-toggle"

export type ShrineId = "hero" | "about" | "experience" | "projects" | "skills" | "contact"

interface ShrineInfo {
  id: ShrineId
  name: string
  kanji: string
  subtitle: string
  artifactName: string
  hanamiImg: string
  yureiImg: string
}

export const SHRINES: ShrineInfo[] = [
  {
    id: "hero",
    name: "Home",
    kanji: "始",
    subtitle: "序章 ・ Sanctuary Codex",
    artifactName: "Torii Gate",
    hanamiImg: "/images/courtyard/torii-hanami.png",
    yureiImg: "/images/courtyard/torii-yurei.png",
  },
  {
    id: "about",
    name: "About Me",
    kanji: "影",
    subtitle: "物語 ・ Reflection Basin",
    artifactName: "Chōzubachi",
    hanamiImg: "/images/courtyard/chozubachi-hanami.png",
    yureiImg: "/images/courtyard/chozubachi-yurei.png",
  },
  {
    id: "experience",
    name: "Experience",
    kanji: "歩",
    subtitle: "歩み ・ Path of Footsteps",
    artifactName: "Stepping Stones",
    hanamiImg: "/images/courtyard/stones-hanami.png",
    yureiImg: "/images/courtyard/stones-yurei.png",
  },
  {
    id: "projects",
    name: "Projects",
    kanji: "卷",
    subtitle: "絵巻 ・ Gallery of Ema",
    artifactName: "Ema Plaque",
    hanamiImg: "/images/courtyard/ema-hanami.png",
    yureiImg: "/images/courtyard/ema-yurei.png",
  },
  {
    id: "skills",
    name: "Skills",
    kanji: "印",
    subtitle: "印章 ・ Omikuji Fortune",
    artifactName: "Omikuji Box",
    hanamiImg: "/images/courtyard/omikuji-hanami.png",
    yureiImg: "/images/courtyard/omikuji-yurei.png",
  },
  {
    id: "contact",
    name: "Contact",
    kanji: "結",
    subtitle: "結び ・ Prayer Altar",
    artifactName: "Kasuga Tōrō",
    hanamiImg: "/images/courtyard/toro-hanami.png",
    yureiImg: "/images/courtyard/toro-yurei.png",
  },
]

const READY_GATED_SHRINES = new Set<ShrineId>(["hero"])

const GATE_FLAVOR: Record<ShrineId, { hanami: string; yurei: string }> = {
  hero: {
    hanami: "Entering Hanami Sanctuary…",
    yurei: "Crossing the Yūrei Veil…",
  },
  about: {
    hanami: "Ripples stir the Reflection Basin…",
    yurei: "Peering into the dark mirror…",
  },
  experience: {
    hanami: "Stepping onto the Path of Seasons…",
    yurei: "Footsteps echo through the fog…",
  },
  projects: {
    hanami: "Unfurling the Gallery of Ema…",
    yurei: "Unsealing the cursed plaques…",
  },
  skills: {
    hanami: "Shaking the Omikuji fortune…",
    yurei: "Drawing a forbidden omen…",
  },
  contact: {
    hanami: "Lighting the Prayer Altar…",
    yurei: "Summoning the blood lantern…",
  },
}

interface ShrineChamberModalProps {
  activeShrine: ShrineId | null
  onClose: () => void
  onSelectShrine: (id: ShrineId) => void
}

export function ShrineChamberModal({
  activeShrine,
  onClose,
  onSelectShrine,
}: ShrineChamberModalProps) {
  const { theme } = useHanakageTheme()
  const isDark = theme === "yurei"

  const [doorsOpen, setDoorsOpen] = useState(false)
  const [closingOut, setClosingOut] = useState(false)
  const [gatePhase, setGatePhase] = useState<"confirm" | "loading" | "open">("confirm")
  const [overlayMounted, setOverlayMounted] = useState(true)
  const [mountChamber, setMountChamber] = useState(false)
  const [gateProgress, setGateProgress] = useState(0)
  const [chamberReady, setChamberReady] = useState(false)
  const [hudPinned, setHudPinned] = useState(false)
  const [edgeTop, setEdgeTop] = useState(false)
  const [edgeBottom, setEdgeBottom] = useState(false)
  const [headerHovered, setHeaderHovered] = useState(false)
  const [dockHovered, setDockHovered] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const isClosingRef = useRef(false)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const wasOpenRef = useRef(false)
  const prevShrineRef = useRef<ShrineId | null>(null)
  const readyWaitStartRef = useRef(0)
  const hasOpenedGateRef = useRef(false)
  const isImmersiveHome = activeShrine === "hero"

  const handleChamberReady = useCallback(() => {
    setChamberReady(true)
  }, [])

  // 3-Stage Naruto-style Gate Confirm -> Sacred Seal Loading -> Deferred Heavy 3D Mount -> Shoji Open
  // CRITICAL: Defer mounting the heavy Three.js scene until AFTER the Confirm Strike paints,
  // eliminating the main-thread freeze on click so feedback is instantaneous (<16ms)!
  useEffect(() => {
    if (!activeShrine) {
      wasOpenRef.current = false
      prevShrineRef.current = null
      hasOpenedGateRef.current = false
      setClosingOut(false)
      setDoorsOpen(false)
      setGatePhase("confirm")
      setOverlayMounted(true)
      setMountChamber(false)
      setGateProgress(0)
      setChamberReady(false)
      return
    }

    const isFreshOpen = !wasOpenRef.current
    const isSwitch = wasOpenRef.current && prevShrineRef.current !== activeShrine
    if (!isFreshOpen && !isSwitch) return

    wasOpenRef.current = true
    prevShrineRef.current = activeShrine
    hasOpenedGateRef.current = false
    isClosingRef.current = false
    readyWaitStartRef.current = performance.now()

    setClosingOut(false)
    setDoorsOpen(false)
    setGatePhase("confirm")
    setOverlayMounted(true)
    setMountChamber(false)
    setGateProgress(isFreshOpen ? 22 : 36)
    setChamberReady(!READY_GATED_SHRINES.has(activeShrine))
    playZenSound("gateSelect", isDark)

    // Let the browser paint the Confirm Strike flash + speedlines + kanji stamp FIRST,
    // THEN switch to active loading seal and mount the heavy 3D chamber behind it!
    let mountTimer: ReturnType<typeof setTimeout> | null = null
    let raf1 = 0
    let raf2 = 0
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        mountTimer = setTimeout(() => {
          setGatePhase("loading")
          setMountChamber(true)
        }, isFreshOpen ? 260 : 190)
      })
    })

    const progressTick = setInterval(() => {
      setGateProgress((prev) => {
        if (prev >= 88) return prev
        return Math.min(88, prev + (READY_GATED_SHRINES.has(activeShrine) ? 8 : 20))
      })
    }, 75)

    // Hard safety cap so a user can never get stuck on loading
    const safetyTimer = setTimeout(() => {
      setMountChamber(true)
      setChamberReady(true)
    }, 2800)

    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      if (mountTimer) clearTimeout(mountTimer)
      clearInterval(progressTick)
      clearTimeout(safetyTimer)
    }
  }, [activeShrine, isDark])

  // Once the chamber is mounted & reports ready AND minimum dramatic seal display elapsed -> open Shoji!
  // NOTE: gatePhase is intentionally excluded from deps so setting gatePhase("open") never cancels its own timers!
  useEffect(() => {
    if (!activeShrine || !mountChamber || !chamberReady || hasOpenedGateRef.current) return
    const minDuration = READY_GATED_SHRINES.has(activeShrine) ? 820 : 560
    const elapsed = performance.now() - readyWaitStartRef.current
    const waitMs = Math.max(0, minDuration - elapsed)

    let openRaf1 = 0
    let openRaf2 = 0
    const finishTimer = setTimeout(() => {
      if (hasOpenedGateRef.current) return
      hasOpenedGateRef.current = true
      setGateProgress(100)
      setGatePhase("open")
      playZenSound("shoji", isDark)
      openRaf1 = requestAnimationFrame(() => {
        openRaf2 = requestAnimationFrame(() => {
          setDoorsOpen(true)
        })
      })
    }, waitMs)

    return () => {
      clearTimeout(finishTimer)
      cancelAnimationFrame(openRaf1)
      cancelAnimationFrame(openRaf2)
    }
  }, [activeShrine, mountChamber, chamberReady, isDark])

  // Fade out and unmount the gate overlay reliably after doors start opening
  useEffect(() => {
    if (gatePhase !== "open" || !overlayMounted) return
    const unmountTimer = setTimeout(() => {
      setOverlayMounted(false)
    }, 320)
    return () => clearTimeout(unmountTimer)
  }, [gatePhase, overlayMounted])

  // Reset scroll position when switching chambers (without double-remounting WebGL)
  useEffect(() => {
    if (activeShrine && contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: "auto" })
    }
  }, [activeShrine])

  const handleGracefulClose = () => {
    if (isClosingRef.current) return
    isClosingRef.current = true
    setDoorsOpen(false)
    playZenSound("shoji", isDark)
    playZenSound("wood", isDark)
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {})
    }
    setTimeout(() => {
      setClosingOut(true)
      setTimeout(() => {
        setMountChamber(false)
        onClose()
        isClosingRef.current = false
      }, 180)
    }, 420)
  }

  const handleWarp = (id: ShrineId) => {
    if (id === activeShrine) return
    if (id === "about") playZenSound("water", isDark)
    else if (id === "skills") playZenSound("bamboo", isDark)
    else if (id === "contact") playZenSound("flame", isDark)
    else if (id === "projects") playZenSound("chime", isDark)
    else if (id === "experience") playZenSound("wood", isDark)
    else playZenSound("gong", isDark)
    onSelectShrine(id)
  }

  // Track browser fullscreen state & edge hover for immersive Home 3D auto-hide chrome
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener("fullscreenchange", onFsChange)
    return () => document.removeEventListener("fullscreenchange", onFsChange)
  }, [])

  useEffect(() => {
    if (!activeShrine || activeShrine !== "hero") {
      setEdgeTop(false)
      setEdgeBottom(false)
      return
    }
    const onPointerMove = (e: MouseEvent) => {
      setEdgeTop(e.clientY <= 68)
      setEdgeBottom(e.clientY >= window.innerHeight - 86)
    }
    const onMouseLeaveWindow = () => {
      setEdgeTop(false)
      setEdgeBottom(false)
    }
    window.addEventListener("mousemove", onPointerMove)
    document.addEventListener("mouseleave", onMouseLeaveWindow)
    return () => {
      window.removeEventListener("mousemove", onPointerMove)
      document.removeEventListener("mouseleave", onMouseLeaveWindow)
    }
  }, [activeShrine])

  const handleToggleFullscreen = () => {
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {})
      } else {
        document.documentElement.requestFullscreen().catch(() => {})
      }
      playZenSound("wood", isDark)
    } catch {
      // Fullscreen API unavailable
    }
  }

  // Close on ESC key; toggle HUD with H & Fullscreen with F in immersive Home 3D
  useEffect(() => {
    if (!activeShrine) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === "Escape") {
        handleGracefulClose()
        return
      }
      if (activeShrine === "hero" && !e.repeat) {
        const k = e.key.toLowerCase()
        if (k === "h") {
          setHudPinned((p) => !p)
          playZenSound("paper", isDark)
        } else if (k === "f") {
          handleToggleFullscreen()
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [activeShrine, isDark])

  if (!activeShrine) return null

  const currentInfo = SHRINES.find((s) => s.id === activeShrine) || SHRINES[0]
  const currentIdx = SHRINES.findIndex((s) => s.id === activeShrine)
  const accent = isDark ? "#ef4444" : "#b23a2e"
  const accentText = isDark ? "#f87171" : "#8e2b20"
  const accentSoft = isDark ? "rgba(220, 38, 38, 0.16)" : "rgba(178, 58, 46, 0.1)"
  const borderCol = isDark ? "rgba(220, 38, 38, 0.25)" : "rgba(178, 58, 46, 0.22)"

  const showHeader = !isImmersiveHome || hudPinned || edgeTop || headerHovered
  const showDock = !isImmersiveHome || hudPinned || edgeBottom || dockHovered

  const renderChamber = () => {
    if (!mountChamber) return null
    switch (activeShrine) {
      case "hero":
        return (
          <SanctuaryHome3D
            onWarp={handleWarp}
            onReady={handleChamberReady}
            hudPinned={hudPinned}
            onToggleHud={() => {
              setHudPinned((p) => !p)
              playZenSound("paper", isDark)
            }}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            topChromeVisible={showHeader}
          />
        )
      case "about":
        return <AboutChamber />
      case "experience":
        return <ExperienceChamber />
      case "projects":
        return <ProjectsChamber />
      case "skills":
        return <SkillsChamber />
      case "contact":
        return <ContactChamber />
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${currentInfo.name} Shrine Chamber`}
      className="fixed inset-0 z-50 flex flex-col w-screen h-screen overflow-hidden select-none"
      style={{
        background: isDark
          ? "radial-gradient(ellipse 80% 70% at 50% 35%, rgba(28, 12, 16, 0.96) 0%, rgba(8, 5, 8, 0.98) 100%)"
          : "radial-gradient(ellipse 85% 75% at 50% 30%, rgba(254, 249, 240, 0.96) 0%, rgba(242, 230, 210, 0.98) 100%)",
        opacity: closingOut ? 0 : 1,
        transition: closingOut ? "opacity 180ms ease-out" : "none",
        willChange: "opacity",
      }}
    >
      {/* Subtle Ambient Chamber Backdrop Pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage: `repeating-radial-gradient(circle at 50% 42%, transparent 0, transparent 34px, ${accent}22 34px, ${accent}22 35px)`,
          maskImage: "radial-gradient(ellipse 70% 65% at 50% 42%, black 20%, transparent 82%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 65% at 50% 42%, black 20%, transparent 82%)",
        }}
        aria-hidden="true"
      />

      {/* Sliding Shoji Doors Transition (GPU-accelerated, zero layout thrash) */}
      <div
        className="absolute inset-0 pointer-events-none z-40 flex overflow-hidden"
        style={{ contain: "layout paint" }}
        aria-hidden="true"
      >
        <div
          className="w-1/2 h-full border-r"
          style={{
            transform: doorsOpen ? "translate3d(-102%, 0, 0)" : "translate3d(0, 0, 0)",
            transition: doorsOpen
              ? "transform 720ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease 460ms"
              : "transform 480ms cubic-bezier(0.4, 0, 0.2, 1), opacity 180ms ease",
            opacity: doorsOpen ? 0.92 : 1,
            willChange: "transform, opacity",
            backfaceVisibility: "hidden",
            background: isDark
              ? "linear-gradient(90deg, #10090d 0%, #170e14 100%)"
              : "linear-gradient(90deg, #faf1e2 0%, #fdf8ef 100%)",
            borderColor: isDark ? "#5c252d" : "#9c392d",
            boxShadow: isDark
              ? "12px 0 40px rgba(0,0,0,0.65)"
              : "12px 0 36px rgba(84,48,26,0.22)",
          }}
        >
          <div
            className="w-full h-full opacity-25"
            style={{
              backgroundImage: isDark
                ? `linear-gradient(to right, rgba(220,38,38,0.28) 1px, transparent 1px),
                   linear-gradient(to bottom, rgba(220,38,38,0.28) 1px, transparent 1px)`
                : `linear-gradient(to right, rgba(142,43,32,0.3) 1px, transparent 1px),
                   linear-gradient(to bottom, rgba(142,43,32,0.3) 1px, transparent 1px)`,
              backgroundSize: "38px 38px",
            }}
          />
        </div>
        <div
          className="w-1/2 h-full border-l"
          style={{
            transform: doorsOpen ? "translate3d(102%, 0, 0)" : "translate3d(0, 0, 0)",
            transition: doorsOpen
              ? "transform 720ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease 460ms"
              : "transform 480ms cubic-bezier(0.4, 0, 0.2, 1), opacity 180ms ease",
            opacity: doorsOpen ? 0.92 : 1,
            willChange: "transform, opacity",
            backfaceVisibility: "hidden",
            background: isDark
              ? "linear-gradient(270deg, #10090d 0%, #170e14 100%)"
              : "linear-gradient(270deg, #faf1e2 0%, #fdf8ef 100%)",
            borderColor: isDark ? "#5c252d" : "#9c392d",
            boxShadow: isDark
              ? "-12px 0 40px rgba(0,0,0,0.65)"
              : "-12px 0 36px rgba(84,48,26,0.22)",
          }}
        >
          <div
            className="w-full h-full opacity-25"
            style={{
              backgroundImage: isDark
                ? `linear-gradient(to right, rgba(220,38,38,0.28) 1px, transparent 1px),
                   linear-gradient(to bottom, rgba(220,38,38,0.28) 1px, transparent 1px)`
                : `linear-gradient(to right, rgba(142,43,32,0.3) 1px, transparent 1px),
                   linear-gradient(to bottom, rgba(142,43,32,0.3) 1px, transparent 1px)`,
              backgroundSize: "38px 38px",
            }}
          />
        </div>
        {/* Center seam light glow fading softly as doors part */}
        <div
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px]"
          style={{
            background: isDark
              ? "linear-gradient(to bottom, transparent, rgba(239,68,68,0.65), transparent)"
              : "linear-gradient(to bottom, transparent, rgba(212,166,72,0.75), transparent)",
            opacity: doorsOpen ? 0 : 0.9,
            transition: "opacity 240ms ease",
          }}
        />
      </div>

      {/* ── Naruto-Inspired Gate Confirm Strike & Sacred Seal Loading Overlay (All 6 Gates!) ── */}
      {overlayMounted && (
        <div
          className="absolute inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
          style={{
            background: isDark
              ? "radial-gradient(circle at 50% 48%, rgba(88, 12, 22, 0.94) 0%, rgba(10, 4, 8, 0.98) 70%)"
              : "radial-gradient(circle at 50% 48%, rgba(255, 250, 238, 0.96) 0%, rgba(244, 226, 200, 0.98) 72%)",
            opacity: gatePhase === "open" ? 0 : 1,
            transition: gatePhase === "open" ? "opacity 260ms ease-out" : "none",
            pointerEvents: gatePhase === "open" ? "none" : "auto",
          }}
          aria-live="polite"
        >
          {/* Radial Anime Speedlines */}
          <div
            className="absolute -inset-24 pointer-events-none"
            style={{
              backgroundImage: isDark
                ? "repeating-conic-gradient(from 0deg at 50% 50%, rgba(239,68,68,0.22) 0deg 2deg, transparent 2deg 11deg)"
                : "repeating-conic-gradient(from 0deg at 50% 50%, rgba(212,166,72,0.26) 0deg 2.2deg, rgba(244,114,182,0.12) 2.2deg 4deg, transparent 4deg 13deg)",
              maskImage: "radial-gradient(circle at 50% 50%, transparent 16%, black 42%, transparent 78%)",
              WebkitMaskImage: "radial-gradient(circle at 50% 50%, transparent 16%, black 42%, transparent 78%)",
              animation: "hanakage-gate-speedlines 0.9s ease-out forwards",
            }}
          />

          {/* Subtle Yūrei CRT Scanlines */}
          {isDark && (
            <div
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 4px)",
              }}
            />
          )}

          {/* Opening Impact Flash */}
          {gatePhase === "confirm" && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: isDark
                  ? "radial-gradient(circle, rgba(239,68,68,0.8) 0%, rgba(127,29,29,0.25) 55%, transparent 100%)"
                  : "radial-gradient(circle, rgba(255,252,240,0.95) 0%, rgba(252,211,77,0.45) 52%, transparent 100%)",
                animation: "hanakage-gate-flash-out 0.34s ease-out forwards",
              }}
            />
          )}

          {/* Spinning Sacred Seal Rings + Gate Artifact & Kanji Stamp */}
          <div className="relative flex items-center justify-center w-48 h-48 sm:w-56 sm:h-56">
            {/* Outer dashed seal ring */}
            <div
              className="absolute inset-0 rounded-full border-2 border-dashed"
              style={{
                borderColor: isDark ? "rgba(239,68,68,0.58)" : "rgba(178,58,46,0.48)",
                boxShadow: isDark
                  ? "0 0 36px rgba(220,38,38,0.36), inset 0 0 28px rgba(153,27,27,0.28)"
                  : "0 0 32px rgba(245,158,11,0.28), inset 0 0 24px rgba(244,114,182,0.16)",
                animation: isDark
                  ? "hanakage-gate-ring-spin 5.5s linear infinite"
                  : "hanakage-gate-ring-spin 7.5s linear infinite",
              }}
            />
            {/* Inner counter-rotating ring */}
            <div
              className="absolute inset-4 rounded-full border"
              style={{
                borderColor: isDark ? "rgba(248,113,113,0.45)" : "rgba(212,166,72,0.68)",
                animation: "hanakage-gate-ring-spin-rev 4.2s linear infinite",
              }}
            >
              <span
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full"
                style={{
                  background: isDark ? "#ef4444" : "#d97706",
                  boxShadow: isDark ? "0 0 12px #ef4444" : "0 0 10px #f59e0b",
                }}
              />
            </div>

            {/* Gate artifact emblem + stamped kanji */}
            <div
              className="relative flex flex-col items-center justify-center"
              style={{
                animation: isDark
                  ? "hanakage-gate-stamp-yurei 0.34s cubic-bezier(0.22, 1, 0.36, 1) both"
                  : "hanakage-gate-stamp-hanami 0.34s cubic-bezier(0.22, 1, 0.36, 1) both",
              }}
            >
              <img
                src={isDark ? currentInfo.yureiImg : currentInfo.hanamiImg}
                alt={currentInfo.artifactName}
                className="w-24 h-24 sm:w-28 sm:h-28 object-contain select-none"
                style={{
                  filter: isDark
                    ? "drop-shadow(0 0 22px rgba(239,68,68,0.65))"
                    : "drop-shadow(0 10px 24px rgba(178,58,46,0.28))",
                }}
                draggable={false}
              />
              <span
                className="absolute -bottom-1 text-3xl sm:text-4xl font-serif font-bold leading-none select-none"
                style={{
                  color: isDark ? "#fecaca" : "#9c2f24",
                  textShadow: isDark
                    ? "0 0 20px rgba(239,68,68,0.95), 2px 0 0 rgba(56,189,248,0.45)"
                    : "0 2px 12px rgba(255,248,220,0.95), 0 0 16px rgba(245,158,11,0.5)",
                }}
              >
                {currentInfo.kanji}
              </span>
            </div>
          </div>

          {/* Gate Title & Atmospheric Flavor Subtitle */}
          <div className="mt-6 text-center px-6">
            <div
              className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.3em] mb-1"
              style={{ color: isDark ? "#f87171" : "#9c2f24" }}
            >
              <span>0{currentIdx + 1} / 06</span>
              <span>·</span>
              <span>{currentInfo.artifactName}</span>
            </div>
            <h2
              className="hanakage-heading text-2xl sm:text-3xl font-bold tracking-wide"
              style={{
                color: isDark ? "#ffe4e6" : "#3b231d",
                textShadow: isDark ? "0 0 24px rgba(239,68,68,0.5)" : "none",
              }}
            >
              {currentInfo.name}
            </h2>
            <p
              className="mt-1.5 text-xs font-serif italic opacity-80"
              style={{ color: isDark ? "#fca5a5" : "#7c4a32" }}
            >
              {GATE_FLAVOR[activeShrine][isDark ? "yurei" : "hanami"]}
            </p>
          </div>

          {/* Ink-Brush Progress Bar (synced to real WebGL onReady!) */}
          <div className="mt-6 w-56 sm:w-64">
            <div
              className="h-1.5 w-full rounded-full overflow-hidden border"
              style={{
                borderColor: isDark ? "rgba(239,68,68,0.38)" : "rgba(178,58,46,0.28)",
                background: isDark ? "rgba(255,255,255,0.06)" : "rgba(178,58,46,0.1)",
              }}
            >
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${gateProgress}%`,
                  backgroundSize: "200% 100%",
                  backgroundImage: isDark
                    ? "linear-gradient(90deg, #7f1d1d 0%, #ef4444 45%, #fca5a5 60%, #991b1b 100%)"
                    : "linear-gradient(90deg, #b23a2e 0%, #e07a5f 45%, #fcd34d 65%, #b23a2e 100%)",
                  animation: "hanakage-gate-shimmer 1.1s linear infinite",
                  boxShadow: isDark
                    ? "0 0 12px rgba(239,68,68,0.75)"
                    : "0 0 10px rgba(245,158,11,0.5)",
                }}
              />
            </div>
            <div
              className="mt-2 flex items-center justify-between text-[9px] font-mono uppercase tracking-widest opacity-65"
              style={{ color: isDark ? "#fca5a5" : "#8e2b20" }}
            >
              <span>{chamberReady ? "Seal Broken" : isDark ? "Breaking Seal" : "Awakening"}</span>
              <span>{Math.round(gateProgress)}%</span>
            </div>
          </div>
        </div>
      )}

      {/* ── TOP COMPACT CHAMBER HUD (floats & auto-hides to top edge in immersive Home 3D) ── */}
      <header
        onMouseEnter={() => setHeaderHovered(true)}
        onMouseLeave={() => setHeaderHovered(false)}
        className={`px-4 sm:px-8 py-3 border-b flex items-center justify-between gap-3 shrink-0 backdrop-blur-md transition-all duration-300 ${
          isImmersiveHome ? "absolute top-0 inset-x-0 z-30" : "relative z-20"
        }`}
        style={{
          borderColor: borderCol,
          background: isDark ? "rgba(12, 8, 10, 0.8)" : "rgba(251, 245, 234, 0.84)",
          transform: showHeader ? "translate3d(0, 0, 0)" : "translate3d(0, -108%, 0)",
          opacity: showHeader ? 1 : 0,
          pointerEvents: showHeader ? "auto" : "none",
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 p-1"
            style={{ borderColor: borderCol, background: accentSoft }}
          >
            <img
              src={isDark ? currentInfo.yureiImg : currentInfo.hanamiImg}
              alt={currentInfo.artifactName}
              className="w-full h-full object-contain"
              draggable={false}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="font-serif font-bold text-xs px-1.5 py-0.5 rounded border leading-none"
                style={{ borderColor: borderCol, color: accentText, background: accentSoft }}
              >
                {currentInfo.kanji}
              </span>
              <span className="font-bold text-sm sm:text-base truncate" style={{ color: "var(--text-primary)" }}>
                {currentInfo.name}
              </span>
              <span className="hidden sm:inline text-[10px] font-mono opacity-55">
                0{currentIdx + 1}/06
              </span>
            </div>
            <p className="text-[10px] font-mono opacity-60 truncate">{currentInfo.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="inline-flex items-center justify-center p-2 rounded-full border backdrop-blur-md transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer shrink-0"
            style={{
              borderColor: isFullscreen ? accent : borderCol,
              background: isDark ? "rgba(21, 16, 18, 0.8)" : "rgba(251, 245, 234, 0.85)",
              color: isFullscreen ? accentText : "var(--text-primary)",
            }}
            title={isFullscreen ? "Exit Fullscreen (F)" : "Enter Fullscreen (F)"}
            aria-label={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>
          <GraphicsSettingsToggle compact />
          <button
            type="button"
            onClick={handleGracefulClose}
            className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl border text-xs font-mono font-bold tracking-wider uppercase transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
            style={{
              borderColor: borderCol,
              background: accentSoft,
              color: accentText,
            }}
            title="Return to Shrine Courtyard (ESC)"
          >
            <span className="font-serif text-sm leading-none">戻</span>
            <span className="hidden xs:inline">Garden</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* ── CENTER STAGE: Dedicated Single-Chamber Content (Edge-to-Edge in Home 3D!) ── */}
      <div
        ref={contentRef}
        className={`relative z-10 flex-1 select-text flex flex-col ${
          isImmersiveHome
            ? "p-0 overflow-hidden"
            : "overflow-y-auto emaki-scrollable px-4 sm:px-8 py-6 sm:py-10"
        }`}
      >
        <div
          key={activeShrine}
          className={isImmersiveHome ? "w-full h-full flex-1 flex flex-col" : "w-full my-auto"}
          style={{
            transform: doorsOpen ? "scale(1)" : "scale(0.975)",
            opacity: doorsOpen ? 1 : 0.72,
            transition:
              "transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms cubic-bezier(0.22, 1, 0.36, 1)",
            willChange: "transform, opacity",
          }}
        >
          {renderChamber()}
        </div>
      </div>

      {/* ── BOTTOM RPG QUICK-SLOT ARTIFACT DOCK (floats & auto-hides to bottom edge in Home 3D) ── */}
      <nav
        aria-label="Shrine Quick-Slot Navigation"
        className={`px-3 sm:px-6 pb-3 sm:pb-4 pt-2 flex justify-center shrink-0 pointer-events-none transition-all duration-300 ${
          isImmersiveHome ? "absolute bottom-0 inset-x-0 z-30" : "relative z-20"
        }`}
        style={{
          transform: showDock ? "translate3d(0, 0, 0)" : "translate3d(0, 118%, 0)",
          opacity: showDock ? 1 : 0,
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div
          onMouseEnter={() => setDockHovered(true)}
          onMouseLeave={() => setDockHovered(false)}
          className={`${showDock ? "pointer-events-auto" : "pointer-events-none"} flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-2xl border backdrop-blur-xl shadow-2xl overflow-x-auto max-w-full`}
          style={{
            borderColor: borderCol,
            background: isDark ? "rgba(14, 9, 12, 0.88)" : "rgba(253, 246, 236, 0.9)",
            boxShadow: isDark
              ? "0 12px 32px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.06)"
              : "0 10px 28px rgba(84,48,26,0.18), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          {SHRINES.map((shrine) => {
            const isActive = shrine.id === activeShrine
            return (
              <button
                key={shrine.id}
                type="button"
                onClick={() => handleWarp(shrine.id)}
                className={`group relative flex flex-col sm:flex-row items-center gap-1 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border transition-all duration-200 cursor-pointer shrink-0 ${
                  isActive ? "scale-105" : "opacity-65 hover:opacity-100 hover:-translate-y-0.5"
                }`}
                style={{
                  borderColor: isActive ? accent : "transparent",
                  background: isActive ? accentSoft : "transparent",
                  boxShadow: isActive ? `0 0 16px ${accent}33` : undefined,
                }}
                title={`${shrine.name} — ${shrine.artifactName}`}
              >
                <img
                  src={isDark ? shrine.yureiImg : shrine.hanamiImg}
                  alt={shrine.name}
                  draggable={false}
                  className="w-7 h-6 sm:w-8 sm:h-7 object-contain transition-transform duration-200 group-hover:scale-110"
                />
                <span
                  className="text-[10px] sm:text-xs font-mono font-semibold whitespace-nowrap"
                  style={{ color: isActive ? accentText : "var(--text-primary)" }}
                >
                  <span className="sm:hidden font-serif">{shrine.kanji}</span>
                  <span className="hidden sm:inline">{shrine.name}</span>
                </span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
