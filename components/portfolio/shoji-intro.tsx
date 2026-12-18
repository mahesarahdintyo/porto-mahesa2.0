"use client"

import React, { useState, useRef } from "react"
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

    // Impact flash & screen shake
    setImpactFlash(true)
    setTimeout(() => setImpactFlash(false), 200)

    setTimeout(() => {
      setShaking(true)
      setTimeout(() => setShaking(false), 450)
    }, 60)

    // Doors slide apart revealing the courtyard
    setTimeout(() => {
      setOpened(true)
      playZenSound("shoji", isDark)
    }, 500)

    // Cleanup
    setTimeout(() => {
      setVisible(false)
      onComplete?.()
    }, 1650)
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
        quote: "“Sever the seal to enter the domain.”",
        buttonText: "SEVER THE SEAL",
        kanji: "斬",
        doorBorder: "#5c4d6e",
        doorBg:
          "radial-gradient(ellipse at 95% 50%, #1d1726 0%, #0d0a12 65%, #060408 100%)",
        doorBgRight:
          "radial-gradient(ellipse at 5% 50%, #1d1726 0%, #0d0a12 65%, #060408 100%)",
        accentColor: "#c8b8ff",
        glowAura: "rgba(200, 184, 255, 0.42)",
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
        quote: "“Unsheathe the blade to enter the spring sanctuary.”",
        buttonText: "SLICE TO ENTER",
        kanji: "開",
        doorBorder: "#8e2b20",
        doorBg:
          "radial-gradient(ellipse at 95% 50%, #fdf7ee 0%, #efe0ca 65%, #dec6a7 100%)",
        doorBgRight:
          "radial-gradient(ellipse at 5% 50%, #fdf7ee 0%, #efe0ca 65%, #dec6a7 100%)",
        accentColor: "#b23a2e",
        glowAura: "rgba(178, 58, 46, 0.35)",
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
        background: isDark ? "#08070a" : "#1a120f",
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
      {/* ── Background Ambiance: Sakura Petals (Light) vs Rain & Embers (Dark) ── */}
      <div
        className="absolute inset-0 pointer-events-none z-10 overflow-hidden opacity-55 transition-transform duration-700 ease-out"
        style={{
          transform: `translate(${mousePos.x * 6}px, ${mousePos.y * 4}px)`,
        }}
      >
        {isDark ? (
          <>
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(105deg, transparent 0, transparent 48px, rgba(255,255,255,0.035) 48px, rgba(255,255,255,0.035) 49px)",
                animation: "hanakage-rain 0.75s linear infinite",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 25% 35%, rgba(255,100,50,0.18) 1.5px, transparent 2.5px), radial-gradient(circle at 75% 65%, rgba(200,180,255,0.15) 1.5px, transparent 2.5px)",
                backgroundSize: "180px 180px",
                animation: "hanakage-ash 4s ease-in-out infinite alternate",
              }}
            />
          </>
        ) : (
          <>
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 35%, rgba(255, 238, 206, 0.55) 0%, transparent 70%)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(ellipse at 30% 40%, rgba(255, 182, 193, 0.35) 2.5px, transparent 4px), radial-gradient(ellipse at 70% 60%, rgba(255, 192, 203, 0.3) 2px, transparent 3.5px)",
                backgroundSize: "140px 140px",
                animation: "hanakage-ash 5s ease-in-out infinite alternate",
              }}
            />
          </>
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
        className={`absolute top-0 left-0 bottom-0 w-1/2 border-r z-20 overflow-hidden transition-transform duration-700 ease-in-out ${
          shaking ? "hanakage-shoji-shake" : ""
        }`}
        style={{
          transform: opened ? "translateX(-100%)" : "translateX(0)",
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

        {/* LEFT HALF OF 3D GATE ARTIFACT (Active only when doors slide apart) */}
        {opened && (
          <div
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-[240px] h-[240px] sm:w-[310px] sm:h-[310px] md:w-[360px] md:h-[360px] pointer-events-none"
            style={{ clipPath: "inset(0 50% 0 0)" }}
          >
            {isDark ? (
              <ShiroOniGateArtifact isHovered={false} mousePos={{ x: 0, y: 0 }} />
            ) : (
              <SakuraGateArtifact isHovered={false} mousePos={{ x: 0, y: 0 }} />
            )}
          </div>
        )}
      </div>

      {/* ── RIGHT SHOJI DOOR ── */}
      <div
        className={`absolute top-0 right-0 bottom-0 w-1/2 border-l z-20 overflow-hidden transition-transform duration-700 ease-in-out ${
          shaking ? "hanakage-shoji-shake" : ""
        }`}
        style={{
          transform: opened ? "translateX(100%)" : "translateX(0)",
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

        {/* RIGHT HALF OF 3D GATE ARTIFACT (Active only when doors slide apart) */}
        {opened && (
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-[240px] h-[240px] sm:w-[310px] sm:h-[310px] md:w-[360px] md:h-[360px] pointer-events-none"
            style={{ clipPath: "inset(0 0 0 50%)" }}
          >
            {isDark ? (
              <ShiroOniGateArtifact isHovered={false} mousePos={{ x: 0, y: 0 }} />
            ) : (
              <SakuraGateArtifact isHovered={false} mousePos={{ x: 0, y: 0 }} />
            )}
          </div>
        )}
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
          {/* Ambient 3D Halo & Rotating Sumi-e Ensō Aura */}
          <div
            className="absolute inset-4 rounded-full pointer-events-none transition-all duration-500"
            style={{
              background: isDark
                ? `radial-gradient(circle, ${centerArtifactHovered ? "rgba(200,184,255,0.28)" : "rgba(150,130,220,0.12)"} 0%, transparent 68%)`
                : `radial-gradient(circle, ${centerArtifactHovered ? "rgba(232,137,159,0.38)" : "rgba(212,163,95,0.18)"} 0%, transparent 68%)`,
              transform: centerArtifactHovered ? "scale(1.12)" : "scale(1)",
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

      {/* ── ATMOSPHERIC INTERACTIVE 3D FLOATING PARTICLES (Sakura Petals / Spirit Wisps) ── */}
      {!opened && (
        <InteractiveFloatingParticles isDark={isDark} mousePos={mousePos} />
      )}

      {/* ── FOREGROUND OVERLAY: TITLE, QUOTE & INTERACTIVE BUTTON ── */}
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

          {/* Bottom Interactive Slash Prompt & Quote */}
          <div className="flex flex-col items-center gap-2.5 pb-1 text-center max-w-md pointer-events-auto">
            <p
              className="text-xs sm:text-sm font-serif italic tracking-wide drop-shadow px-4"
              style={{ color: isDark ? "#d4ccdf" : "#5a453e", opacity: 0.92 }}
            >
              {modeData.quote}
            </p>

            {/* Glowing Katana Slash Trigger Button with 3D Tactile Bevel */}
            <button
              onClick={triggerSlash}
              className="group pointer-events-auto relative px-7 py-2.5 rounded-xl border flex items-center gap-3 text-xs font-mono font-bold tracking-widest uppercase transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
              style={{
                borderColor: isHovered
                  ? modeData.accentColor
                  : isDark
                    ? "rgba(200,184,255,0.38)"
                    : "rgba(178,58,46,0.38)",
                background: isDark
                  ? "linear-gradient(180deg, rgba(32,25,44,0.95) 0%, rgba(16,12,22,0.96) 100%)"
                  : "linear-gradient(180deg, rgba(255,252,246,0.96) 0%, rgba(244,228,206,0.95) 100%)",
                color: isDark ? "#e4dcff" : "#8e2b20",
                boxShadow: isHovered
                  ? `0 8px 28px ${modeData.glowAura}, inset 0 1px 0 rgba(255,255,255,0.22)`
                  : isDark
                    ? "0 6px 20px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)"
                    : "0 6px 18px rgba(70,35,15,0.2), inset 0 1px 0 rgba(255,255,255,0.85)",
              }}
            >
              <span className="font-serif text-base font-bold">{modeData.kanji}</span>
              <span>{modeData.buttonText}</span>
              <span className="font-serif text-base font-bold">{modeData.kanji}</span>
            </button>

            <span
              className="text-[10px] font-mono tracking-wider uppercase opacity-65"
              style={{ color: isDark ? "#a79cb5" : "#7c6861" }}
            >
              ✦ Swipe / drag across screen or click button to slash ✦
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
 * Interactive 3D Floating Particles (Sakura Petals or Onibi Spirit Flames)
 * Reacts to mouse movement and clicks.
 */
function InteractiveFloatingParticles({
  isDark,
  mousePos,
}: {
  isDark: boolean
  mousePos: { x: number; y: number }
}) {
  const petals = [
    { id: 1, top: "18%", left: "20%", dur: "7s", scale: 0.9 },
    { id: 2, top: "25%", right: "22%", dur: "8s", scale: 1.1 },
    { id: 3, top: "65%", left: "15%", dur: "6.5s", scale: 0.85 },
    { id: 4, top: "70%", right: "25%", dur: "7.5s", scale: 1.05 },
    { id: 5, top: "42%", left: "28%", dur: "9s", scale: 0.95 },
    { id: 6, top: "35%", right: "32%", dur: "7.2s", scale: 0.9 },
  ]

  const wisps = [
    { id: 1, top: "30%", left: "16%", dur: "4.8s", size: "w-10 h-10 sm:w-12 sm:h-12", px: 26, py: 20 },
    { id: 2, top: "38%", right: "18%", dur: "5.4s", size: "w-9 h-9 sm:w-11 sm:h-11", px: -22, py: -16 },
    { id: 3, top: "66%", left: "25%", dur: "6.1s", size: "w-8 h-8 sm:w-10 sm:h-10", px: 18, py: -14 },
    { id: 4, top: "64%", right: "26%", dur: "5.0s", size: "w-8 h-8 sm:w-10 sm:h-10", px: -16, py: 18 },
  ]

  const [poppedIds, setPoppedIds] = useState<number[]>([])

  const handleParticleClick = (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    playZenSound("bamboo", isDark)
    setPoppedIds((prev) => [...prev, id])
    setTimeout(() => {
      setPoppedIds((prev) => prev.filter((p) => p !== id))
    }, 2000)
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-24 overflow-hidden">
      {isDark ? (
        <>
          {/* 3D Interactive Onibi Spirit Flame Wisps */}
          {wisps.map((wisp) => (
            <div
              key={wisp.id}
              className={`absolute ${wisp.size} cursor-pointer pointer-events-auto transition-transform duration-300 hover:scale-125`}
              style={{
                top: wisp.top,
                left: wisp.left,
                right: wisp.right,
                transform: `translate(${mousePos.x * wisp.px}px, ${mousePos.y * wisp.py}px)`,
              }}
              onClick={(e) => {
                e.stopPropagation()
                playZenSound("flame", true)
              }}
              title="Onibi Spirit Wisp"
            >
              <img
                src="/images/gate/onibi-wisp.png"
                alt="Onibi Spirit Wisp"
                draggable={false}
                className="w-full h-full object-contain select-none pointer-events-none mix-blend-screen"
                style={{
                  animation: `hanakage-intro-wisp ${wisp.dur} ease-in-out infinite`,
                  filter: "drop-shadow(0 0 12px rgba(200, 184, 255, 0.7))",
                }}
              />
            </div>
          ))}
        </>
      ) : (
        <>
          {/* 3D Interactive Drifting Sakura Petals */}
          {petals.map((petal) => {
            const isPopped = poppedIds.includes(petal.id)
            if (isPopped) return null

            return (
              <div
                key={petal.id}
                className="absolute cursor-pointer pointer-events-auto transition-transform duration-300 hover:scale-150 active:scale-125"
                style={{
                  top: petal.top,
                  left: petal.left,
                  right: petal.right,
                  transform: `scale(${petal.scale}) translate(${
                    mousePos.x * 30
                  }px, ${mousePos.y * 25}px)`,
                }}
                onClick={(e) => handleParticleClick(petal.id, e)}
                title="Sakura Petal - Click to pop"
              >
                <img
                  src="/images/gate/sakura-petal.png"
                  alt="Sakura Petal"
                  draggable={false}
                  className="w-6 h-6 sm:w-7 sm:h-7 object-contain select-none pointer-events-none"
                  style={{
                    animation: `hanakage-intro-petal ${petal.dur} ease-in-out infinite`,
                    filter: "drop-shadow(0 4px 6px rgba(130, 50, 65, 0.25))",
                  }}
                />
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
