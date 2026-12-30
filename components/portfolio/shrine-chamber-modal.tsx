"use client"

import React, { useState, useEffect, useRef } from "react"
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
  const [modalVisible, setModalVisible] = useState(false)
  const [hudPinned, setHudPinned] = useState(false)
  const [edgeTop, setEdgeTop] = useState(false)
  const [edgeBottom, setEdgeBottom] = useState(false)
  const [headerHovered, setHeaderHovered] = useState(false)
  const [dockHovered, setDockHovered] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const isClosingRef = useRef(false)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const wasOpenRef = useRef(false)
  const isImmersiveHome = activeShrine === "hero"

  // Open Shoji doors only after WebGL/chamber paints its first frame so sliding stays butter-smooth
  useEffect(() => {
    if (activeShrine && !wasOpenRef.current) {
      wasOpenRef.current = true
      isClosingRef.current = false
      setDoorsOpen(false)
      setModalVisible(false)
      playZenSound("shoji", isDark)
      let raf1 = 0
      let raf2 = 0
      let openTimer: ReturnType<typeof setTimeout> | null = null
      raf1 = requestAnimationFrame(() => {
        setModalVisible(true)
        raf2 = requestAnimationFrame(() => {
          openTimer = setTimeout(() => setDoorsOpen(true), 140)
        })
      })
      return () => {
        cancelAnimationFrame(raf1)
        cancelAnimationFrame(raf2)
        if (openTimer) clearTimeout(openTimer)
      }
    }
    if (!activeShrine) {
      wasOpenRef.current = false
      setModalVisible(false)
      setDoorsOpen(false)
    }
  }, [activeShrine, isDark])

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
    setTimeout(() => {
      setModalVisible(false)
      onClose()
      isClosingRef.current = false
    }, 520)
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
    switch (activeShrine) {
      case "hero":
        return (
          <SanctuaryHome3D
            onWarp={handleWarp}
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
        opacity: modalVisible ? 1 : 0,
        transition: "opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)",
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
