"use client"

import React, { useState, useRef, useEffect } from "react"
import { useHanakageTheme } from "./theme-provider"
import { playZenSound } from "@/lib/sound"

interface ShojiIntroProps {
  onComplete?: () => void
}

export function ShojiIntro({ onComplete }: ShojiIntroProps) {
  const { theme } = useHanakageTheme()
  const isDark = theme === "yurei"

  const [slashed, setSlashed] = useState(false)
  const [shaking, setShaking] = useState(false)
  const [impactFlash, setImpactFlash] = useState(false)
  const [opened, setOpened] = useState(false)
  const [visible, setVisible] = useState(true)
  const [isHovered, setIsHovered] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [centerArtifactHovered, setCenterArtifactHovered] = useState(false)

  // Drag / swipe detection for Katana slash
  const dragStartPos = useRef<{ x: number; y: number } | null>(null)

  const triggerSlash = () => {
    if (slashed) return
    setSlashed(true)
    playZenSound("slash", isDark)

    // Crisp impact flash & brief shake
    setImpactFlash(true)
    setTimeout(() => setImpactFlash(false), 160)

    setTimeout(() => {
      setShaking(true)
      setTimeout(() => setShaking(false), 220)
    }, 30)

    // Doors glide apart quickly revealing the live courtyard behind
    setTimeout(() => {
      setOpened(true)
      playZenSound("shoji", isDark)
    }, 240)

    // Cleanup right as the sliding doors finish clearing the viewport
    setTimeout(() => {
      setVisible(false)
      onComplete?.()
    }, 960)
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartPos.current = { x: e.clientX, y: e.clientY }
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragStartPos.current || slashed) return
    const dx = e.clientX - dragStartPos.current.x
    const dy = e.clientY - dragStartPos.current.y
    const distance = Math.hypot(dx, dy)

    // If dragged more than 40px, treat as katana blade swipe gesture
    if (distance > 40) {
      triggerSlash()
    }
    dragStartPos.current = null
  }

  if (!visible) return null

  const modeData = isDark
    ? {
        badge: "YAMAZAKI DOMAIN ・ 山崎白鬼門",
        title: "SHIRO ONI — THE YAMAZAKI GATE",
        quote: "“Click the sacred seal or swipe across to enter the domain.”",
        doorBorder: "#5c4d6e",
        doorBg:
          "radial-gradient(ellipse at 95% 50%, #1d1726 0%, #0d0a12 65%, #060408 100%)",
        doorBgRight:
          "radial-gradient(ellipse at 5% 50%, #1d1726 0%, #0d0a12 65%, #060408 100%)",
        accentColor: "#c8b8ff",
        trailColor: "#c8b8ff",
        tanzakuLeft: "山崎白鬼門",
        tanzakuRight: "修羅の領域",
        tanzakuSubLeft: "SHIRO ONI DOMAIN",
        tanzakuSubRight: "WAY OF THE WARRIOR",
        lanternKanjiLeft: "山",
        lanternKanjiRight: "崎",
      }
    : {
        badge: "SPRING SANCTUARY ・ 桜花神門",
        title: "HANAKAGE — THE BLOSSOM GATE",
        quote: "“Touch the sacred blossom seal to part the spring gate.”",
        doorBorder: "#8e2b20",
        doorBg:
          "radial-gradient(ellipse at 95% 50%, #fdf7ee 0%, #efe0ca 65%, #dec6a7 100%)",
        doorBgRight:
          "radial-gradient(ellipse at 5% 50%, #fdf7ee 0%, #efe0ca 65%, #dec6a7 100%)",
        accentColor: "#b23a2e",
        trailColor: "#b23a2e",
        tanzakuLeft: "春光神門開",
        tanzakuRight: "一期一会庭",
        tanzakuSubLeft: "SACRED SPRING GATE",
        tanzakuSubRight: "TREASURED ENCOUNTER",
        lanternKanjiLeft: "桜",
        lanternKanjiRight: "春",
      }

  // 3D beveled Kumiko lattice background gradient (highlight + timber + recessed shadow)
  const kumikoLatticeBg = isDark
    ? [
        "linear-gradient(to right, rgba(200,184,255,0.08) 0px, rgba(42,33,56,0.55) 2px, rgba(0,0,0,0.65) 4px, transparent 5px)",
        "linear-gradient(to bottom, rgba(200,184,255,0.08) 0px, rgba(42,33,56,0.55) 2px, rgba(0,0,0,0.65) 4px, transparent 5px)",
      ].join(", ")
    : [
        "linear-gradient(to right, rgba(255,250,240,0.55) 0px, rgba(168,108,68,0.34) 2px, rgba(84,42,24,0.32) 4px, transparent 5px)",
        "linear-gradient(to bottom, rgba(255,250,240,0.55) 0px, rgba(168,108,68,0.34) 2px, rgba(84,42,24,0.32) 4px, transparent 5px)",
      ].join(", ")

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden select-none cursor-default"
      style={{
        pointerEvents: opened ? "none" : "auto",
        background: "transparent",
        perspective: "1200px",
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        setMousePos({ x: 0, y: 0 })
      }}
      onMouseMove={(e) => {
        if (!isHovered) return
        const rect = e.currentTarget.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        setMousePos({
          x: (e.clientX - cx) / (rect.width / 2),
          y: (e.clientY - cy) / (rect.height / 2),
        })
      }}
    >
      {/* ── Background Ambiance: Distant Rain (Dark) vs Soft Sun Warmth (Light) ── */}
      <div
        className="absolute inset-0 pointer-events-none z-10 overflow-hidden transition-opacity duration-300 ease-out"
        style={{
          opacity: opened ? 0 : 0.45,
          transform: `translate3d(${mousePos.x * 6}px, ${mousePos.y * 4}px, 0)`,
        }}
      >
        {isDark ? (
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "repeating-linear-gradient(105deg, transparent 0, transparent 54px, rgba(200,184,255,0.03) 54px, rgba(200,184,255,0.03) 55px)",
              animation: "hanakage-rain 0.85s linear infinite",
            }}
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% 35%, rgba(255, 238, 206, 0.55) 0%, transparent 70%)",
            }}
          />
        )}
      </div>

      {/* ── Impact Flash on Slicing ── */}
      {impactFlash && (
        <div
          className="absolute inset-0 z-40 pointer-events-none transition-opacity duration-150"
          style={{
            background: isDark
              ? "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.95) 0%, rgba(180,160,255,0.7) 40%, rgba(10,8,14,0.9) 80%)"
              : "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.95) 0%, rgba(255,210,140,0.8) 40%, rgba(142,43,32,0.8) 80%)",
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* ── LEFT SHOJI DOOR ── */}
      <div
        className={`absolute top-0 left-0 bottom-0 w-1/2 border-r z-20 overflow-hidden ${
          shaking ? "hanakage-shoji-shake" : ""
        }`}
        style={{
          transform: opened ? "translate3d(-102%, 0, 0)" : "translate3d(0, 0, 0)",
          transition: "transform 680ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform",
          backfaceVisibility: "hidden",
          contain: "layout paint",
          background: modeData.doorBg,
          borderColor: modeData.doorBorder,
          boxShadow: opened
            ? isDark
              ? "15px 0 45px rgba(0,0,0,0.85)"
              : "10px 0 35px rgba(50,20,10,0.35)"
            : isDark
              ? "inset -12px 0 28px rgba(0,0,0,0.75), inset -2px 0 0 rgba(200,184,255,0.16)"
              : "inset -10px 0 26px rgba(105,65,38,0.18), inset -2px 0 0 rgba(212,175,95,0.35)",
        }}
      >
        {/* Living Shadow Play behind translucent Left Washi Shoji Paper */}
        <ShojiPaperShadowPlay side="left" isDark={isDark} mousePos={mousePos} />

        {/* 3D Beveled Kumiko Geometric Lattice with Parallax Depth */}
        <div
          className="absolute inset-0 opacity-45 transition-transform duration-500 ease-out pointer-events-none"
          style={{
            backgroundImage: kumikoLatticeBg,
            backgroundSize: "52px 52px",
            transform: `translate(${mousePos.x * 10}px, ${mousePos.y * 6}px)`,
          }}
        />

        {/* Subtle 3D inner perimeter wood moulding */}
        <div
          className="absolute inset-3 sm:inset-5 pointer-events-none rounded-sm"
          style={{
            border: isDark
              ? "1px solid rgba(200, 184, 255, 0.14)"
              : "1px solid rgba(178, 128, 62, 0.28)",
            boxShadow: isDark
              ? "inset 0 0 40px rgba(0,0,0,0.65)"
              : "inset 0 0 35px rgba(135,88,48,0.14)",
          }}
        />

        {/* 3D Interactive Corner Fittings (Kanamono) - Left Door */}
        <InteractiveCornerFitting position="top-left" isDark={isDark} mousePos={mousePos} />
        <InteractiveCornerFitting position="bottom-left" isDark={isDark} mousePos={mousePos} />

        {/* 3D Interactive Hanging Shrine Lantern - Left Flank */}
        <div
          className="absolute left-5 sm:left-10 md:left-16 top-6 sm:top-10 transition-transform duration-300 ease-out hidden sm:block"
          style={{
            transform: `translate(${mousePos.x * 14}px, ${mousePos.y * 8}px)`,
          }}
        >
          <InteractiveLantern
            kanji={modeData.lanternKanjiLeft}
            side="left"
            isDark={isDark}
            mousePos={mousePos}
          />
        </div>

        {/* 3D Interactive Glass Wind Chime (Fūrin) - Hanami Light Mode Only */}
        {!isDark && (
          <div
            className="absolute left-[22%] sm:left-[26%] top-2 sm:top-3 transition-transform duration-300 ease-out hidden md:block z-10"
            style={{
              transform: `translate(${mousePos.x * 12}px, ${mousePos.y * 7}px)`,
            }}
          >
            <InteractiveFurin side="left" mousePos={mousePos} />
          </div>
        )}

        {/* 3D Interactive Vertical Poetry Scroll (Tanzaku) - Left Flank */}
        <div
          className="absolute left-6 sm:left-12 md:left-20 top-1/2 transition-transform duration-300 ease-out hidden md:block"
          style={{
            transform: `translate(${mousePos.x * 16}px, calc(-50% + ${mousePos.y * 10}px))`,
          }}
        >
          <InteractiveTanzaku
            kanji={modeData.tanzakuLeft}
            subtitle={modeData.tanzakuSubLeft}
            isDark={isDark}
            mousePos={mousePos}
          />
        </div>

        {/* LEFT HALF OF 3D GATE ARTIFACT (Pre-mounted so door split has zero stutter) */}
        <div
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-[240px] h-[240px] sm:w-[310px] sm:h-[310px] md:w-[360px] md:h-[360px] pointer-events-none"
          style={{
            clipPath: "inset(0 50% 0 0)",
            opacity: opened ? 1 : 0,
            transition: "opacity 120ms ease",
          }}
        >
          {isDark ? (
            <ShiroOniGateArtifact isHovered={false} mousePos={{ x: 0, y: 0 }} />
          ) : (
            <SakuraGateArtifact isHovered={false} mousePos={{ x: 0, y: 0 }} />
          )}
        </div>
      </div>

      {/* ── RIGHT SHOJI DOOR ── */}
      <div
        className={`absolute top-0 right-0 bottom-0 w-1/2 border-l z-20 overflow-hidden ${
          shaking ? "hanakage-shoji-shake" : ""
        }`}
        style={{
          transform: opened ? "translate3d(102%, 0, 0)" : "translate3d(0, 0, 0)",
          transition: "transform 680ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform",
          backfaceVisibility: "hidden",
          contain: "layout paint",
          background: modeData.doorBgRight,
          borderColor: modeData.doorBorder,
          boxShadow: opened
            ? isDark
              ? "-15px 0 45px rgba(0,0,0,0.85)"
              : "-10px 0 35px rgba(50,20,10,0.35)"
            : isDark
              ? "inset 12px 0 28px rgba(0,0,0,0.75), inset 2px 0 0 rgba(200,184,255,0.16)"
              : "inset 10px 0 26px rgba(105,65,38,0.18), inset 2px 0 0 rgba(212,175,95,0.35)",
        }}
      >
        {/* Living Shadow Play behind translucent Right Washi Shoji Paper */}
        <ShojiPaperShadowPlay side="right" isDark={isDark} mousePos={mousePos} />

        {/* 3D Beveled Kumiko Geometric Lattice with Parallax Depth */}
        <div
          className="absolute inset-0 opacity-45 transition-transform duration-500 ease-out pointer-events-none"
          style={{
            backgroundImage: kumikoLatticeBg,
            backgroundSize: "52px 52px",
            transform: `translate(${mousePos.x * 10}px, ${mousePos.y * 6}px)`,
          }}
        />

        {/* Subtle 3D inner perimeter wood moulding */}
        <div
          className="absolute inset-3 sm:inset-5 pointer-events-none rounded-sm"
          style={{
            border: isDark
              ? "1px solid rgba(200, 184, 255, 0.14)"
              : "1px solid rgba(178, 128, 62, 0.28)",
            boxShadow: isDark
              ? "inset 0 0 40px rgba(0,0,0,0.65)"
              : "inset 0 0 35px rgba(135,88,48,0.14)",
          }}
        />

        {/* 3D Interactive Corner Fittings (Kanamono) - Right Door */}
        <InteractiveCornerFitting position="top-right" isDark={isDark} mousePos={mousePos} />
        <InteractiveCornerFitting position="bottom-right" isDark={isDark} mousePos={mousePos} />

        {/* 3D Interactive Hanging Shrine Lantern - Right Flank */}
        <div
          className="absolute right-5 sm:right-10 md:right-16 top-6 sm:top-10 transition-transform duration-300 ease-out hidden sm:block"
          style={{
            transform: `translate(${mousePos.x * 14}px, ${mousePos.y * 8}px)`,
          }}
        >
          <InteractiveLantern
            kanji={modeData.lanternKanjiRight}
            side="right"
            isDark={isDark}
            mousePos={mousePos}
          />
        </div>

        {/* 3D Interactive Glass Wind Chime (Fūrin) - Hanami Light Mode Only */}
        {!isDark && (
          <div
            className="absolute right-[22%] sm:right-[26%] top-2 sm:top-3 transition-transform duration-300 ease-out hidden md:block z-10"
            style={{
              transform: `translate(${mousePos.x * 12}px, ${mousePos.y * 7}px)`,
            }}
          >
            <InteractiveFurin side="right" mousePos={mousePos} />
          </div>
        )}

        {/* 3D Interactive Vertical Poetry Scroll (Tanzaku) - Right Flank */}
        <div
          className="absolute right-6 sm:right-12 md:right-20 top-1/2 transition-transform duration-300 ease-out hidden md:block"
          style={{
            transform: `translate(${mousePos.x * 16}px, calc(-50% + ${mousePos.y * 10}px))`,
          }}
        >
          <InteractiveTanzaku
            kanji={modeData.tanzakuRight}
            subtitle={modeData.tanzakuSubRight}
            isDark={isDark}
            mousePos={mousePos}
          />
        </div>

        {/* RIGHT HALF OF 3D GATE ARTIFACT (Pre-mounted so door split has zero stutter) */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-[240px] h-[240px] sm:w-[310px] sm:h-[310px] md:w-[360px] md:h-[360px] pointer-events-none"
          style={{
            clipPath: "inset(0 0 0 50%)",
            opacity: opened ? 1 : 0,
            transition: "opacity 120ms ease",
          }}
        >
          {isDark ? (
            <ShiroOniGateArtifact isHovered={false} mousePos={{ x: 0, y: 0 }} />
          ) : (
            <SakuraGateArtifact isHovered={false} mousePos={{ x: 0, y: 0 }} />
          )}
        </div>
      </div>

      {/* ── UNIFIED INTERACTIVE 3D SACRED GATE ARTIFACT (Centered & Continuous while doors are closed) ── */}
      {!opened && (
        <div
          className="absolute left-1/2 top-1/2 w-[240px] h-[240px] sm:w-[310px] sm:h-[310px] md:w-[360px] md:h-[360px] z-30 cursor-pointer transition-opacity duration-300"
          style={{
            opacity: slashed ? 0.4 : 1,
            transform: `translate(calc(-50% + ${mousePos.x * 20}px), calc(-50% + ${mousePos.y * 14}px))`,
            transition: "transform 0.2s ease-out, opacity 0.3s ease",
            transformStyle: "preserve-3d",
          }}
          onMouseEnter={() => {
            setCenterArtifactHovered(true)
            playZenSound("wood", isDark)
          }}
          onMouseLeave={() => setCenterArtifactHovered(false)}
          onClick={(e) => {
            e.stopPropagation()
            triggerSlash()
          }}
          title={isDark ? "Slash the seal to enter" : "Buka gerbang / Tebas segel"}
        >
          {/* Ambient Breathing Aura & Rotating Sumi-e Ensō on hover */}
          <div
            className={`absolute inset-4 rounded-full pointer-events-none transition-all duration-500 ${
              centerArtifactHovered ? "" : "hanakage-shoji-seal"
            }`}
            style={{
              background: isDark
                ? `radial-gradient(circle, ${centerArtifactHovered ? "rgba(200,184,255,0.34)" : "rgba(150,130,220,0.18)"} 0%, transparent 68%)`
                : `radial-gradient(circle, ${centerArtifactHovered ? "rgba(232,137,159,0.42)" : "rgba(212,163,95,0.24)"} 0%, transparent 68%)`,
              transform: centerArtifactHovered ? "scale(1.15)" : "scale(1)",
            }}
          />

          {centerArtifactHovered && (
            <div
              className="absolute -inset-6 sm:-inset-10 pointer-events-none z-0 hanakage-sumi-enso flex items-center justify-center animate-pulse"
              aria-hidden="true"
            >
              <svg viewBox="0 0 200 200" className="w-full h-full opacity-60">
                <circle
                  cx="100"
                  cy="100"
                  r="82"
                  fill="none"
                  stroke={isDark ? "#c8b8ff" : "#b23a2e"}
                  strokeWidth="2.8"
                  strokeDasharray="430 70"
                  strokeLinecap="round"
                  style={{ filter: "blur(1px)" }}
                />
              </svg>
            </div>
          )}

          <div className="relative z-10 w-full h-full transition-transform duration-300 hover:scale-105">
            {isDark ? (
              <ShiroOniGateArtifact
                isHovered={centerArtifactHovered}
                mousePos={mousePos}
              />
            ) : (
              <SakuraGateArtifact
                isHovered={centerArtifactHovered}
                mousePos={mousePos}
              />
            )}
          </div>
        </div>
      )}

      {/* ── LIVING ATMOSPHERE CANVAS: Komorebi Sun-Dust (Light) vs Moonlit Mist Motes (Dark) ── */}
      {!opened && (
        <ShojiLivingAtmosphere isDark={isDark} mousePos={mousePos} />
      )}

      {/* ── FOREGROUND OVERLAY: TITLE & CLICK-SEAL PROMPT (Button removed per design) ── */}
      {!opened && (
        <div
          className="absolute inset-0 z-30 flex flex-col items-center justify-between py-8 sm:py-12 px-4 pointer-events-none transition-all duration-300"
          style={{
            opacity: slashed ? 0 : 1,
            transform: slashed
              ? "scale(0.92)"
              : `translate(${mousePos.x * 8}px, ${mousePos.y * 5}px)`,
          }}
        >
          {/* Top Mode Badge */}
          <div className="flex flex-col items-center gap-1.5 pt-1">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-[11px] font-mono tracking-widest uppercase backdrop-blur-md shadow-md"
              style={{
                borderColor: isDark ? "rgba(200,184,255,0.42)" : "rgba(178,58,46,0.4)",
                color: modeData.accentColor,
                background: isDark ? "rgba(12,9,18,0.82)" : "rgba(255,250,242,0.88)",
                boxShadow: isDark
                  ? "0 4px 16px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)"
                  : "0 4px 14px rgba(80,40,20,0.12), inset 0 1px 0 rgba(255,255,255,0.8)",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full animate-ping"
                style={{ background: isDark ? "#c8b8ff" : "#b23a2e" }}
              />
              <span>{modeData.badge}</span>
            </div>
            <h1
              className="text-xl sm:text-2xl md:text-3xl font-black tracking-widest uppercase mt-1 font-serif text-center"
              style={{
                color: isDark ? "#ffffff" : "#2b2320",
                textShadow: isDark
                  ? "0 2px 14px rgba(0,0,0,0.85)"
                  : "0 2px 10px rgba(255,248,236,0.9)",
              }}
            >
              {modeData.title}
            </h1>
          </div>

          {/* Bottom Quote & Click-Center-Seal Hint */}
          <div className="flex flex-col items-center gap-2 pb-2 text-center max-w-md pointer-events-none">
            <p
              className="text-xs sm:text-sm font-serif italic tracking-wide drop-shadow px-4"
              style={{ color: isDark ? "#d4ccdf" : "#5a453e", opacity: 0.92 }}
            >
              {modeData.quote}
            </p>

            <span
              className="text-[10px] font-mono tracking-widest uppercase opacity-70"
              style={{ color: isDark ? "#c8b8ff" : "#8e2b20" }}
            >
              ✦ Click center seal or swipe across screen ✦
            </span>
          </div>
        </div>
      )}

      {/* ── Katana Slash Cutting Beam Animation ── */}
      {slashed && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-40 overflow-visible"
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
        >
          <defs>
            <filter id="gate-spark-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="7" result="glow" />
              <feMerge>
                <feMergeNode in="glow" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Broad slash impact aura */}
          <path
            d="M -50,110 Q 500,320 1050,480"
            pathLength="1000"
            fill="none"
            stroke={modeData.trailColor}
            strokeWidth="28"
            strokeLinecap="round"
            strokeDasharray="1000"
            strokeDashoffset="1000"
            filter="url(#gate-spark-glow)"
            style={{ animation: "hanakage-katana-trail 0.48s ease-out forwards" }}
          />

          {/* Incandescent white blade cutting edge */}
          <path
            d="M -50,110 Q 500,320 1050,480"
            pathLength="1000"
            fill="none"
            stroke="#ffffff"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="1000"
            strokeDashoffset="1000"
            style={{
              animation: "hanakage-katana-draw 0.5s cubic-bezier(0.15, 0.85, 0.35, 1) forwards",
              filter: "drop-shadow(0 0 12px #fff) drop-shadow(0 0 5px #ffb347)",
            }}
          />

          {/* Center impact flare */}
          <g transform="translate(500, 310) rotate(20)">
            <ellipse
              cx="0"
              cy="0"
              rx="160"
              ry="16"
              fill="white"
              style={{
                animation: "hanakage-slash-flare 0.45s ease-out forwards",
                filter: "blur(6px)",
              }}
            />
            <ellipse
              cx="0"
              cy="0"
              rx="90"
              ry="40"
              fill={modeData.trailColor}
              style={{
                animation: "hanakage-slash-flare 0.45s ease-out forwards",
                filter: "blur(14px)",
              }}
            />
          </g>
        </svg>
      )}
    </div>
  )
}

/**
 * SakuraGateArtifact (3D Sculpted Light / Hanami Mode):
 * Uses 3D sculpted Torii + Sakura + Shimenawa + Ema + Suzu Bell asset with perspective tilt & rim shadow.
 */
function SakuraGateArtifact({
  isHovered,
  mousePos,
}: {
  isHovered: boolean
  mousePos: { x: number; y: number }
}) {
  const tiltX = isHovered ? mousePos.y * -8 : mousePos.y * -2.5
  const tiltY = isHovered ? mousePos.x * 8 : mousePos.x * 2.5
  const floatY = isHovered ? mousePos.y * -5 : 0

  return (
    <div
      className="w-full h-full flex items-center justify-center"
      style={{
        transform: isHovered
          ? `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(${floatY}px) scale(1.05)`
          : `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(0px) scale(1)`,
        transition: isHovered
          ? "transform 0.14s ease-out, filter 0.25s ease"
          : "transform 0.55s cubic-bezier(0.34,1.56,0.64,1), filter 0.35s ease",
        transformOrigin: "center center",
        filter: isHovered
          ? "drop-shadow(0 22px 26px rgba(90, 32, 18, 0.38)) drop-shadow(0 0 22px rgba(232, 137, 159, 0.45))"
          : "drop-shadow(0 14px 18px rgba(72, 30, 18, 0.32))",
      }}
    >
      <img
        src="/images/gate/sakura-gate.png"
        alt="Hanakage Sacred Sakura Gate 3D Artifact"
        draggable={false}
        className="w-full h-full object-contain select-none pointer-events-none"
      />
    </div>
  )
}

/**
 * ShiroOniGateArtifact (3D Sculpted Dark / Yūrei Mode):
 * Uses 3D sculpted Obsidian Torii + Charred Branch + UI Eyes Ema + Ember Charm asset with perspective tilt & spirit glow.
 */
function ShiroOniGateArtifact({
  isHovered,
  mousePos,
}: {
  isHovered: boolean
  mousePos: { x: number; y: number }
}) {
  const tiltX = isHovered ? mousePos.y * -8 : mousePos.y * -2.5
  const tiltY = isHovered ? mousePos.x * 8 : mousePos.x * 2.5
  const floatY = isHovered ? mousePos.y * -5 : 0

  return (
    <div
      className="w-full h-full flex items-center justify-center"
      style={{
        transform: isHovered
          ? `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(${floatY}px) scale(1.05)`
          : `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(0px) scale(1)`,
        transition: isHovered
          ? "transform 0.14s ease-out, filter 0.25s ease"
          : "transform 0.55s cubic-bezier(0.34,1.56,0.64,1), filter 0.35s ease",
        transformOrigin: "center center",
        filter: isHovered
          ? "drop-shadow(0 24px 28px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 24px rgba(200, 184, 255, 0.5))"
          : "drop-shadow(0 16px 20px rgba(0, 0, 0, 0.78)) drop-shadow(0 0 12px rgba(155, 135, 220, 0.22))",
      }}
    >
      <img
        src="/images/gate/shiro-oni-gate.png"
        alt="Shiro Oni Yamazaki Gate 3D Artifact"
        draggable={false}
        className="w-full h-full object-contain select-none pointer-events-none"
      />
    </div>
  )
}

/**
 * 3D Interactive Corner Fittings (Kanamono / 四隅の飾り金具)
 * Sculpted gold/brass (Hanami) or pewter/obsidian (Yūrei) filigree corner plates.
 */
function InteractiveCornerFitting({
  position,
  isDark,
  mousePos,
}: {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right"
  isDark: boolean
  mousePos: { x: number; y: number }
}) {
  const [isHovered, setIsHovered] = useState(false)
  const isTop = position.startsWith("top")
  const isLeft = position.endsWith("left")

  const flipX = isLeft ? 1 : -1
  const flipY = isTop ? 1 : -1

  return (
    <div
      className="absolute z-10 w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 cursor-pointer transition-all duration-300"
      style={{
        top: isTop ? 10 : "auto",
        bottom: !isTop ? 10 : "auto",
        left: isLeft ? 10 : "auto",
        right: !isLeft ? 10 : "auto",
        transform: `translate(${mousePos.x * 6}px, ${mousePos.y * 6}px) scale(${
          isHovered ? 1.12 : 1
        })`,
        filter: isHovered
          ? `drop-shadow(0 6px 12px rgba(0,0,0,0.45)) drop-shadow(0 0 14px ${
              isDark ? "rgba(200,184,255,0.65)" : "rgba(255,205,90,0.75)"
            })`
          : isDark
            ? "drop-shadow(0 4px 10px rgba(0,0,0,0.75))"
            : "drop-shadow(0 4px 8px rgba(65,32,12,0.35))",
      }}
      onMouseEnter={() => {
        setIsHovered(true)
        playZenSound("wood", isDark)
      }}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        playZenSound("chime", isDark)
      }}
      title="Ornamental Kanamono Corner Fitting"
    >
      <img
        src={isDark ? "/images/gate/kanamono-yurei.png" : "/images/gate/kanamono-hanami.png"}
        alt="Ornamental Kanamono Fitting"
        draggable={false}
        className="w-full h-full object-contain select-none pointer-events-none"
        style={{
          transform: `scale(${flipX}, ${flipY})`,
        }}
      />
    </div>
  )
}

/**
 * 3D Interactive Japanese Lantern (Chōchin / 提灯):
 * Sculpted 3D paper lantern with volumetric glow, dynamic pendulum sway, and crisp glowing kanji.
 */
function InteractiveLantern({
  kanji,
  side,
  isDark,
  mousePos,
}: {
  kanji: string
  side: "left" | "right"
  isDark: boolean
  mousePos: { x: number; y: number }
}) {
  const [isHovered, setIsHovered] = useState(false)
  const [swingImpulse, setSwingImpulse] = useState(0)

  const handleMouseEnter = () => {
    setIsHovered(true)
    playZenSound("flame", isDark)
    setSwingImpulse(side === "left" ? 6 : -6)
    setTimeout(() => setSwingImpulse(0), 700)
  }

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    playZenSound("flame", isDark)
    playZenSound("chime", isDark)
    setSwingImpulse(side === "left" ? 14 : -14)
    setTimeout(() => setSwingImpulse(0), 900)
  }

  const glowColor = isHovered
    ? isDark
      ? "rgba(200, 184, 255, 0.72)"
      : "rgba(255, 195, 95, 0.75)"
    : isDark
      ? "rgba(180, 160, 255, 0.35)"
      : "rgba(255, 180, 85, 0.38)"

  const dynamicTilt = mousePos.x * (side === "left" ? -4 : 4) + swingImpulse

  return (
    <div
      className="relative flex flex-col items-center cursor-pointer transition-transform duration-300 ease-out select-none w-16 sm:w-20 md:w-24"
      style={{
        transformOrigin: "top center",
        transform: `perspective(600px) rotate(${dynamicTilt}deg) rotateY(${
          mousePos.x * 8
        }deg) scale(${isHovered ? 1.08 : 1})`,
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      title="Sacred Shrine Lantern - Click to swing & chime"
    >
      {/* Volumetric candle/spirit aura behind lantern */}
      <div
        className="absolute inset-x-1 top-[24%] bottom-[22%] rounded-full pointer-events-none transition-all duration-300 blur-md"
        style={{
          background: glowColor,
          opacity: isHovered ? 0.85 : 0.48,
        }}
      />

      <div
        className="relative w-full"
        style={{
          filter: isDark
            ? `drop-shadow(0 12px 18px rgba(0,0,0,0.8)) drop-shadow(0 0 ${isHovered ? "20px" : "10px"} rgba(200,184,255,0.45))`
            : `drop-shadow(0 10px 14px rgba(80,32,14,0.34)) drop-shadow(0 0 ${isHovered ? "18px" : "8px"} rgba(255,190,90,0.45))`,
        }}
      >
        <img
          src={isDark ? "/images/gate/lantern-yurei.png" : "/images/gate/lantern-hanami.png"}
          alt="Sacred Japanese Lantern"
          draggable={false}
          className="w-full h-auto object-contain select-none pointer-events-none"
        />

        {/* Crisp Kanji rendered seamlessly inside the glowing lantern paper core */}
        <span
          className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 font-serif font-black text-base sm:text-lg md:text-xl select-none pointer-events-none transition-transform duration-200"
          style={{
            color: isDark ? "#e8dcff" : "#7c1f16",
            opacity: isHovered ? 0.95 : 0.82,
            textShadow: isDark
              ? "0 0 10px rgba(200,184,255,0.9)"
              : "0 1px 2px rgba(255,245,220,0.85)",
            transform: isHovered ? "scale(1.12)" : "scale(1)",
          }}
        >
          {kanji}
        </span>
      </div>
    </div>
  )
}

/**
 * 3D Interactive Vertical Tanzaku Poetry Scroll (短冊)
 * Sculpted 3D wood & metallic scroll plaque with overlaid calligraphy and embossed Hanko seal.
 */
function InteractiveTanzaku({
  kanji,
  subtitle,
  isDark,
  mousePos,
}: {
  kanji: string
  subtitle: string
  isDark: boolean
  mousePos: { x: number; y: number }
}) {
  const [isHovered, setIsHovered] = useState(false)
  const [clicked, setClicked] = useState(false)

  const handleMouseEnter = () => {
    setIsHovered(true)
    playZenSound("paper", isDark)
  }

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    playZenSound("bamboo", isDark)
    setClicked(true)
    setTimeout(() => setClicked(false), 500)
  }

  const flutterAngle = isHovered ? (mousePos.x > 0 ? 4 : -4) : 0

  return (
    <div
      className="relative w-[56px] sm:w-[64px] md:w-[70px] cursor-pointer select-none transition-all duration-300"
      style={{
        transform: `perspective(700px) rotate(${flutterAngle}deg) rotateY(${
          isHovered ? mousePos.x * 10 : mousePos.x * 3
        }deg) scale(${clicked ? 1.12 : isHovered ? 1.07 : 1}) translateY(${
          isHovered ? -6 : 0
        }px)`,
        filter: isHovered
          ? `drop-shadow(0 14px 20px rgba(0,0,0,0.45)) drop-shadow(0 0 14px ${
              isDark ? "rgba(200,184,255,0.45)" : "rgba(178,58,46,0.35)"
            })`
          : isDark
            ? "drop-shadow(0 10px 14px rgba(0,0,0,0.68))"
            : "drop-shadow(0 8px 12px rgba(60,30,15,0.28))",
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      title="Sacred Tanzaku Scroll - Click to interact"
    >
      <img
        src={isDark ? "/images/gate/tanzaku-yurei.png" : "/images/gate/tanzaku-hanami.png"}
        alt="Sacred Tanzaku Scroll"
        draggable={false}
        className="w-full h-auto object-contain select-none pointer-events-none"
      />

      {/* Overlaid Vertical Calligraphy, Hanko Seal & Subtitle inside the paper face */}
      <div className="absolute inset-x-0 top-[21%] bottom-[12%] flex flex-col items-center justify-between py-1 pointer-events-none">
        <div
          className="font-serif font-bold text-xs sm:text-sm tracking-widest leading-relaxed select-none transition-colors"
          style={{
            writingMode: "vertical-rl",
            color: isHovered
              ? isDark
                ? "#ffffff"
                : "#180f0c"
              : isDark
                ? "#e4dcff"
                : "#3b2720",
            textShadow: isDark ? "0 0 8px rgba(200,184,255,0.35)" : "none",
          }}
        >
          {kanji}
        </div>

        {/* Red / Violet Hanko Stamp */}
        <div
          className="w-4 h-4 rounded-[2px] border flex items-center justify-center text-[8px] font-serif font-black transition-transform duration-200"
          style={{
            borderColor: isDark ? "#c8b8ff" : "#b23a2e",
            color: isDark ? "#c8b8ff" : "#b23a2e",
            background: isDark ? "rgba(200, 184, 255, 0.14)" : "rgba(178, 58, 46, 0.12)",
            transform: isHovered ? "rotate(12deg) scale(1.1)" : "rotate(0deg)",
          }}
        >
          印
        </div>

        {/* Tiny Vertical Subtitle */}
        <span
          className="text-[6.5px] sm:text-[7px] font-mono tracking-tighter uppercase opacity-60"
          style={{
            writingMode: "vertical-rl",
            color: isDark ? "#b8add1" : "#6f5347",
          }}
        >
          {subtitle}
        </span>
      </div>
    </div>
  )
}

/**
 * Living Shadow Play cast onto the back of the translucent washi Shoji paper:
 * - Hanami: Komorebi diagonal sunbeams, swaying sakura branches & fluttering butterflies.
 * - Yūrei: Moonlit glow, distant thunder illumination, swaying gnarled pine branches & drifting mist.
 */
function ShojiPaperShadowPlay({
  side,
  isDark,
  mousePos,
}: {
  side: "left" | "right"
  isDark: boolean
  mousePos: { x: number; y: number }
}) {
  const isLeft = side === "left"
  const shadowColor = isDark ? "rgba(4, 2, 8, 0.72)" : "rgba(72, 46, 36, 0.24)"

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{
        transform: `translate(${mousePos.x * -6}px, ${mousePos.y * -4}px)`,
        transition: "transform 0.5s ease-out",
      }}
      aria-hidden="true"
    >
      {isDark ? (
        <>
          {/* Moonlight glow diffusing through upper washi paper */}
          <div
            className="absolute inset-0"
            style={{
              background: isLeft
                ? "radial-gradient(ellipse 75% 55% at 78% 22%, rgba(168, 148, 224, 0.16) 0%, transparent 70%)"
                : "radial-gradient(ellipse 75% 55% at 22% 22%, rgba(168, 148, 224, 0.16) 0%, transparent 70%)",
            }}
          />

          {/* Periodic distant thunder flash illuminating paper & silhouettes */}
          <div
            className="absolute inset-0"
            style={{
              background: isLeft
                ? "radial-gradient(circle at 60% 25%, rgba(215, 204, 255, 0.65) 0%, rgba(140, 120, 210, 0.18) 55%, transparent 80%)"
                : "radial-gradient(circle at 40% 25%, rgba(215, 204, 255, 0.65) 0%, rgba(140, 120, 210, 0.18) 55%, transparent 80%)",
              animation: "hanakage-shoji-thunder 13s ease-in-out infinite",
              animationDelay: isLeft ? "0s" : "0.08s",
            }}
          />

          {/* Swaying gnarled pine / withered branch shadow behind Shoji */}
          <svg
            viewBox="0 0 360 520"
            className="absolute top-0 w-[85%] h-[78%] opacity-85"
            style={{
              left: isLeft ? "-6%" : "auto",
              right: !isLeft ? "-6%" : "auto",
              transformOrigin: isLeft ? "top left" : "top right",
              transform: isLeft ? "scaleX(1)" : "scaleX(-1)",
              filter: "blur(3.5px)",
              animation: `hanakage-branch-sway ${isLeft ? "9s" : "10.5s"} ease-in-out infinite`,
            }}
            preserveAspectRatio="none"
          >
            <path
              d="M -10,45 Q 95,88 180,68 T 325,112 M 85,72 Q 145,128 210,165 M 165,70 Q 215,35 275,28 M 115,108 Q 75,165 40,210"
              stroke={shadowColor}
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 180,68 Q 225,110 278,136 M 210,165 Q 245,180 282,175 M 40,210 Q 75,245 110,275"
              stroke={shadowColor}
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
          </svg>

          {/* Drifting nocturnal mist shadow ribbons across lower paper */}
          <div
            className="absolute -left-10 -right-10 bottom-0 h-[42%]"
            style={{
              background:
                "radial-gradient(ellipse 60% 45% at 35% 80%, rgba(180, 165, 230, 0.12) 0%, transparent 70%), radial-gradient(ellipse 55% 40% at 75% 85%, rgba(145, 130, 200, 0.10) 0%, transparent 70%)",
              filter: "blur(12px)",
              animation: `hanakage-mist-flow ${isLeft ? "11s" : "13s"} ease-in-out infinite`,
            }}
          />
        </>
      ) : (
        <>
          {/* Warm Komorebi diagonal sunbeams filtering through Shoji paper */}
          <div
            className="absolute -inset-12"
            style={{
              background: isLeft
                ? "linear-gradient(124deg, rgba(255, 232, 175, 0.52) 6%, rgba(255, 224, 155, 0.14) 26%, rgba(255, 238, 190, 0.44) 48%, rgba(255, 224, 155, 0.08) 66%, transparent 82%)"
                : "linear-gradient(124deg, transparent 14%, rgba(255, 238, 190, 0.36) 36%, rgba(255, 224, 155, 0.10) 56%, rgba(255, 232, 175, 0.46) 80%)",
              filter: "blur(10px)",
              animation: `hanakage-komorebi-sway ${isLeft ? "8.5s" : "9.8s"} ease-in-out infinite`,
            }}
          />

          {/* Sunlit Zen Pond Water Caustics Reflection along lower Shoji paper */}
          <div
            className="absolute -left-8 -right-8 bottom-0 h-[38%]"
            style={{
              background: isLeft
                ? "radial-gradient(ellipse 46% 32% at 32% 76%, rgba(255, 206, 118, 0.34) 0%, transparent 72%), radial-gradient(ellipse 38% 24% at 68% 64%, rgba(242, 175, 130, 0.24) 0%, transparent 70%), radial-gradient(ellipse 52% 28% at 48% 88%, rgba(255, 226, 156, 0.28) 0%, transparent 74%)"
                : "radial-gradient(ellipse 46% 32% at 68% 76%, rgba(255, 206, 118, 0.34) 0%, transparent 72%), radial-gradient(ellipse 38% 24% at 32% 64%, rgba(242, 175, 130, 0.24) 0%, transparent 70%), radial-gradient(ellipse 52% 28% at 52% 88%, rgba(255, 226, 156, 0.28) 0%, transparent 74%)",
              filter: "blur(12px)",
              animation: `hanakage-water-caustics ${isLeft ? "7.5s" : "8.6s"} ease-in-out infinite`,
            }}
          />

          {/* Delicate Take-kage (Thin Sumi-e Bamboo Leaf Silhouettes) behind upper corner paper */}
          <svg
            viewBox="0 0 320 320"
            className="absolute top-0 w-[230px] h-[230px] sm:w-[300px] sm:h-[300px] md:w-[360px] md:h-[360px]"
            style={{
              left: isLeft ? "-14px" : "auto",
              right: !isLeft ? "-14px" : "auto",
              transformOrigin: isLeft ? "top left" : "top right",
              transform: isLeft ? "scaleX(1)" : "scaleX(-1)",
              opacity: 0.13,
              filter: "blur(1.4px)",
              animation: `hanakage-bamboo-sway ${isLeft ? "7.8s" : "9.2s"} ease-in-out infinite`,
            }}
            preserveAspectRatio="xMinYMin meet"
          >
            {/* Slender bamboo culm & twigs */}
            <path
              d="M 18,-10 Q 52,85 88,175 T 156,285"
              stroke="#4a382b"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 48,68 Q 108,74 176,56 M 78,142 Q 138,140 198,118 M 36,36 Q 94,28 148,14"
              stroke="#4a382b"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
            {/* Sharp tapered bamboo leaf blades */}
            <g fill="#4a382b">
              <path d="M 142,16 Q 178,4 214,10 Q 178,22 142,16 Z" />
              <path d="M 136,18 Q 168,26 196,42 Q 160,34 136,18 Z" />
              <path d="M 168,58 Q 214,42 258,48 Q 214,66 168,58 Z" />
              <path d="M 164,60 Q 204,68 238,88 Q 196,78 164,60 Z" />
              <path d="M 152,62 Q 176,92 192,122 Q 166,94 152,62 Z" />
              <path d="M 190,120 Q 232,102 272,108 Q 230,128 190,120 Z" />
              <path d="M 184,122 Q 222,134 252,154 Q 214,142 184,122 Z" />
              <path d="M 118,196 Q 162,188 198,202 Q 158,210 118,196 Z" />
              <path d="M 114,200 Q 146,222 168,252 Q 136,228 114,200 Z" />
            </g>
          </svg>
        </>
      )}
    </div>
  )
}

/**
 * 3D Interactive Edo Kiriko Glass Wind Chime (Fūrin / 風鈴) - Hanami Light Mode
 * Gently sways in the spring breeze with an independently fluttering washi wind-catcher ribbon.
 */
function InteractiveFurin({
  side,
  mousePos,
}: {
  side: "left" | "right"
  mousePos: { x: number; y: number }
}) {
  const [isHovered, setIsHovered] = useState(false)
  const [swingImpulse, setSwingImpulse] = useState(0)

  const handleMouseEnter = () => {
    setIsHovered(true)
    playZenSound("chime", false)
    setSwingImpulse(side === "left" ? 7 : -7)
    setTimeout(() => setSwingImpulse(0), 800)
  }

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    playZenSound("chime", false)
    setSwingImpulse(side === "left" ? 15 : -15)
    setTimeout(() => setSwingImpulse(0), 1000)
  }

  const tilt = mousePos.x * (side === "left" ? -3.5 : 3.5) + swingImpulse

  return (
    <div
      className="relative flex flex-col items-center cursor-pointer select-none w-12 lg:w-14"
      style={{
        transformOrigin: "top center",
        transform: `rotate(${tilt}deg) scale(${isHovered ? 1.1 : 1})`,
        transition: "transform 0.35s ease-out",
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      title="Edo Glass Fūrin Wind Chime — Touch to chime"
    >
      <div
        className="w-full flex flex-col items-center"
        style={{
          transformOrigin: "top center",
          animation: `hanakage-furin-sway ${side === "left" ? "4.6s" : "5.2s"} ease-in-out infinite`,
        }}
      >
        <img
          src="/images/gate/furin-bell-hanami.png"
          alt="3D Glass Furin Wind Chime"
          draggable={false}
          className="w-full h-auto object-contain select-none pointer-events-none"
          style={{
            filter: isHovered
              ? "drop-shadow(0 8px 14px rgba(155, 65, 78, 0.35)) drop-shadow(0 0 12px rgba(255, 200, 120, 0.55))"
              : "drop-shadow(0 6px 10px rgba(90, 45, 30, 0.24))",
          }}
        />

        {/* Fluttering Washi Wind-Catcher Strip (Tanzaku-ribbon) attached to the clapper thread */}
        <div
          className="-mt-1 w-4 sm:w-5 h-11 sm:h-13 rounded-[2px] border flex flex-col items-center justify-between py-1.5 shadow-sm pointer-events-none"
          style={{
            transformOrigin: "top center",
            background: "linear-gradient(180deg, #fffdf8 0%, #fde6eb 65%, #f9cfd9 100%)",
            borderColor: "rgba(195, 145, 75, 0.55)",
            boxShadow: "0 4px 8px rgba(85, 42, 32, 0.18), inset 0 0 0 1px rgba(255,255,255,0.6)",
            animation: `hanakage-furin-ribbon ${side === "left" ? "3.4s" : "3.9s"} ease-in-out infinite`,
          }}
        >
          <span
            className="text-[7px] font-serif font-bold tracking-widest opacity-80"
            style={{ writingMode: "vertical-rl", color: "#8e2b20" }}
          >
            春風
          </span>
          <span className="w-1.5 h-1.5 rounded-[1px] bg-[#b23a2e]/75" />
        </div>
      </div>
    </div>
  )
}

/**
 * Living Canvas 2D Atmosphere:
 * - Hanami: Floating Komorebi golden sunlight dust motes drifting in natural air currents.
 * - Yūrei: Drifting silver-violet nocturnal mist motes reacting gently to cursor breeze.
 */
function ShojiLivingAtmosphere({
  isDark,
  mousePos,
}: {
  isDark: boolean
  mousePos: { x: number; y: number }
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const mouseRef = useRef(mousePos)
  mouseRef.current = mousePos

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion) return

    let width = window.innerWidth
    let height = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener("resize", resize)

    const count = width < 640 ? 28 : 48
    const motes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * (isDark ? 2.4 : 2.8),
      vx: (Math.random() - 0.5) * 0.28,
      vy: isDark ? -(0.12 + Math.random() * 0.24) : 0.08 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.012,
      alpha: 0.25 + Math.random() * 0.45,
    }))

    let rafId = 0
    const render = () => {
      ctx.clearRect(0, 0, width, height)
      const mx = mouseRef.current.x
      const my = mouseRef.current.y

      for (const m of motes) {
        m.phase += m.speed
        m.x += m.vx + Math.sin(m.phase) * 0.25 + mx * 0.35
        m.y += m.vy + Math.cos(m.phase * 0.8) * 0.14 + my * 0.2

        if (m.x < -12) m.x = width + 12
        if (m.x > width + 12) m.x = -12
        if (m.y < -12) m.y = height + 12
        if (m.y > height + 12) m.y = -12

        const pulse = 0.65 + 0.35 * Math.sin(m.phase * 1.4)
        const a = m.alpha * pulse

        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.2)
        if (isDark) {
          grad.addColorStop(0, `rgba(216, 200, 255, ${a})`)
          grad.addColorStop(0.5, `rgba(165, 145, 225, ${a * 0.35})`)
          grad.addColorStop(1, "rgba(165, 145, 225, 0)")
        } else {
          // Warm luminous amber-gold & rose-gold sunlight motes clearly visible against cream washi paper
          const isRose = m.r > 2.6
          if (isRose) {
            grad.addColorStop(0, `rgba(224, 108, 130, ${a * 0.85})`)
            grad.addColorStop(0.45, `rgba(232, 137, 159, ${a * 0.36})`)
            grad.addColorStop(1, "rgba(232, 137, 159, 0)")
          } else {
            grad.addColorStop(0, `rgba(218, 144, 38, ${a * 0.92})`)
            grad.addColorStop(0.45, `rgba(242, 184, 78, ${a * 0.42})`)
            grad.addColorStop(1, "rgba(242, 184, 78, 0)")
          }
        }

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(m.x, m.y, m.r * 3.2, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", resize)
    }
  }, [isDark])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-24"
      aria-hidden="true"
    />
  )
}
