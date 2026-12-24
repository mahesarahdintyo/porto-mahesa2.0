"use client"

import React, { useState, useEffect, useRef } from "react"
import { useHanakageTheme } from "./theme-provider"
import { playZenSound } from "@/lib/sound"
import { X } from "lucide-react"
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
  const [chamberKey, setChamberKey] = useState(0)
  const isClosingRef = useRef(false)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const wasOpenRef = useRef(false)

  // Open Shoji doors only when transitioning from closed -> open
  useEffect(() => {
    if (activeShrine && !wasOpenRef.current) {
      wasOpenRef.current = true
      isClosingRef.current = false
      setDoorsOpen(false)
      playZenSound("shoji", isDark)
      const timer = setTimeout(() => setDoorsOpen(true), 45)
      return () => clearTimeout(timer)
    }
    if (!activeShrine) {
      wasOpenRef.current = false
    }
  }, [activeShrine, isDark])

  // Reset scroll position and trigger enter animation when switching chambers
  useEffect(() => {
    if (activeShrine) {
      setChamberKey((k) => k + 1)
      if (contentRef.current) {
        contentRef.current.scrollTo({ top: 0, behavior: "auto" })
      }
    }
  }, [activeShrine])

  const handleGracefulClose = () => {
    if (isClosingRef.current) return
    isClosingRef.current = true
    setDoorsOpen(false)
    playZenSound("shoji", isDark)
    playZenSound("wood", isDark)
    setTimeout(() => {
      onClose()
      isClosingRef.current = false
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

  // Close on ESC key
  useEffect(() => {
    if (!activeShrine) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") handleGracefulClose()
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

  const renderChamber = () => {
    switch (activeShrine) {
      case "hero":
        return <SanctuaryHome3D onWarp={handleWarp} />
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
          ? "radial-gradient(ellipse 80% 70% at 50% 35%, rgba(28, 12, 16, 0.94) 0%, rgba(8, 5, 8, 0.97) 100%)"
          : "radial-gradient(ellipse 85% 75% at 50% 30%, rgba(254, 249, 240, 0.94) 0%, rgba(242, 230, 210, 0.96) 100%)",
        backdropFilter: "blur(12px)",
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

      {/* Sliding Shoji Doors Transition */}
      <div
        className="absolute inset-0 pointer-events-none z-40 flex overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="w-1/2 h-full transition-transform duration-500 ease-in-out border-r"
          style={{
            transform: doorsOpen ? "translateX(-100%)" : "translateX(0)",
            background: isDark ? "#120c10" : "#fdf6ec",
            borderColor: isDark ? "#4a1e24" : "#8e2b20",
            boxShadow: "10px 0 35px rgba(0,0,0,0.5)",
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
          className="w-1/2 h-full transition-transform duration-500 ease-in-out border-l"
          style={{
            transform: doorsOpen ? "translateX(100%)" : "translateX(0)",
            background: isDark ? "#120c10" : "#fdf6ec",
            borderColor: isDark ? "#4a1e24" : "#8e2b20",
            boxShadow: "-10px 0 35px rgba(0,0,0,0.5)",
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
      </div>

      {/* ── TOP COMPACT CHAMBER HUD ── */}
      <header
        className="relative z-20 px-4 sm:px-8 py-3 border-b flex items-center justify-between gap-3 shrink-0 backdrop-blur-md"
        style={{
          borderColor: borderCol,
          background: isDark ? "rgba(12, 8, 10, 0.72)" : "rgba(251, 245, 234, 0.75)",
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

      {/* ── CENTER STAGE: Dedicated Single-Chamber Content ── */}
      <div
        ref={contentRef}
        className={`relative z-10 flex-1 overflow-y-auto emaki-scrollable select-text flex flex-col ${
          activeShrine === "hero" ? "p-3 sm:p-5" : "px-4 sm:px-8 py-6 sm:py-10"
        }`}
      >
        <div
          key={`${activeShrine}-${chamberKey}`}
          className={activeShrine === "hero" ? "w-full h-full flex-1 flex flex-col" : "w-full my-auto"}
          style={{ animation: "hanakage-chamber-enter 0.35s ease-out both" }}
        >
          {renderChamber()}
        </div>
      </div>

      {/* ── BOTTOM RPG QUICK-SLOT ARTIFACT DOCK ── */}
      <nav
        aria-label="Shrine Quick-Slot Navigation"
        className="relative z-20 px-3 sm:px-6 pb-3 sm:pb-4 pt-2 flex justify-center shrink-0 pointer-events-none"
      >
        <div
          className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-2xl border backdrop-blur-xl shadow-2xl overflow-x-auto max-w-full"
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
