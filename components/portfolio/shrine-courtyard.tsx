"use client"

import React, { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { useHanakageTheme } from "./theme-provider"
import { usePortfolioData } from "./portfolio-data-provider"
import { playZenSound } from "@/lib/sound"
import { ThemeToggle } from "./theme-toggle"
import { GraphicsSettingsToggle } from "./graphics-settings-toggle"
import {
  ToriiGateArtifact,
  EmaWallArtifact,
  ChozubachiArtifact,
  OmikujiArtifact,
  ToroLanternArtifact,
  SteppingStonesArtifact,
} from "./shrine-artifacts"
import { ShrineChamberModal, ShrineId, SHRINES } from "./shrine-chamber-modal"
import { Volume2, VolumeX, Shield, Sparkles, Sword } from "lucide-react"
import { ShojiIntro } from "./shoji-intro"

interface ConstellationProps {
  hoveredShrine: ShrineId | null
  isDark: boolean
  mainRef: React.RefObject<HTMLDivElement | null>
  anchors: Record<ShrineId, React.RefObject<HTMLDivElement | null>>
}

function getBezierPoint(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  t: number
) {
  const inv = 1 - t
  return {
    x: inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
    y: inv * inv * y0 + 2 * inv * t * cy + t * t * y1,
  }
}

const CONSTELLATION_CONFIG: Array<{
  id: ShrineId
  curveOffset: { x: number; y: number }
}> = [
  { id: "skills", curveOffset: { x: -25, y: -30 } },
  { id: "projects", curveOffset: { x: 25, y: -30 } },
  { id: "about", curveOffset: { x: -35, y: 20 } },
  { id: "contact", curveOffset: { x: 35, y: 20 } },
  { id: "experience", curveOffset: { x: -20, y: 10 } },
]

/** CelestialConstellation: Japanese mystical star map (Seishuku 星宿) connecting sacred shrines dynamically */
function CelestialConstellation({
  hoveredShrine,
  isDark,
  mainRef,
  anchors,
}: ConstellationProps) {
  const activeColor = isDark ? "#dc2626" : "#b23a2e"
  const starGlow = isDark ? "rgba(239, 68, 68, 0.9)" : "rgba(178, 58, 46, 0.9)"

  const pathRefs = useRef<Record<string, SVGPathElement | null>>({})
  const starRefs = useRef<Record<string, (SVGGElement | null)[]>>({})
  const heroStarRef = useRef<SVGGElement | null>(null)
  const targetStarRefs = useRef<Record<string, SVGGElement | null>>({})

  useEffect(() => {
    let animId: number
    const update = () => {
      const mainEl = mainRef.current
      const heroEl = anchors.hero.current
      if (mainEl && heroEl) {
        const mainRect = mainEl.getBoundingClientRect()
        const heroRect = heroEl.getBoundingClientRect()
        const hx = heroRect.left + heroRect.width / 2 - mainRect.left
        const hy = heroRect.top + heroRect.height / 2 - mainRect.top

        if (heroStarRef.current) {
          heroStarRef.current.setAttribute("transform", `translate(${hx.toFixed(1)}, ${hy.toFixed(1)})`)
        }

        CONSTELLATION_CONFIG.forEach(({ id, curveOffset }) => {
          const targetEl = anchors[id]?.current
          const pathEl = pathRefs.current[id]
          if (!targetEl || !pathEl) return

          const targetRect = targetEl.getBoundingClientRect()
          const tx = targetRect.left + targetRect.width / 2 - mainRect.left
          const ty = targetRect.top + targetRect.height / 2 - mainRect.top

          const cx = (hx + tx) / 2 + curveOffset.x
          const cy = (hy + ty) / 2 + curveOffset.y

          pathEl.setAttribute(
            "d",
            `M ${hx.toFixed(1)},${hy.toFixed(1)} Q ${cx.toFixed(1)},${cy.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}`
          )

          const sList = starRefs.current[id]
          if (sList) {
            const tValues = [0.28, 0.52, 0.76]
            tValues.forEach((t, i) => {
              const el = sList[i]
              if (el) {
                const pt = getBezierPoint(hx, hy, cx, cy, tx, ty, t)
                el.setAttribute("transform", `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`)
              }
            })
          }

          const tStar = targetStarRefs.current[id]
          if (tStar) {
            tStar.setAttribute("transform", `translate(${tx.toFixed(1)}, ${ty.toFixed(1)})`)
          }
        })
      }
      animId = requestAnimationFrame(update)
    }

    animId = requestAnimationFrame(update)
    return () => cancelAnimationFrame(animId)
  }, [anchors, mainRef])

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none z-[5]"
      aria-hidden="true"
    >
      <defs>
        <filter id="celestial-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Central Torii Sacred Star Anchor */}
      <g
        ref={heroStarRef}
        className="hanakage-star-twinkle transition-opacity duration-300"
        style={{ opacity: hoveredShrine ? 1 : 0.4 }}
      >
        <circle
          cx="0"
          cy="0"
          r="4.5"
          fill={activeColor}
          fillOpacity="0.95"
          filter="url(#celestial-glow)"
        />
        <circle cx="0" cy="0" r="1.5" fill="#ffffff" />
      </g>

      {CONSTELLATION_CONFIG.map((c) => {
        const isActive = hoveredShrine === "hero" || hoveredShrine === c.id

        return (
          <g key={c.id} className="transition-opacity duration-300">
            {/* Sacred Constellation Thread */}
            <path
              ref={(el) => {
                pathRefs.current[c.id] = el
              }}
              fill="none"
              stroke={activeColor}
              strokeWidth={isActive ? "1.8" : "1.15"}
              strokeDasharray={isActive ? "5 6" : "3 6"}
              strokeOpacity={isActive ? "0.95" : isDark ? "0.38" : "0.24"}
              className="hanakage-constellation-line transition-all duration-300"
              style={{
                filter: isActive
                  ? isDark
                    ? "drop-shadow(0 0 6px #ef4444)"
                    : "drop-shadow(0 0 5px #b23a2e)"
                  : "none",
              }}
            />

            {/* Micro Starlight Sparks Along Thread */}
            {[0, 1, 2].map((idx) => (
              <g
                key={idx}
                ref={(el) => {
                  if (!starRefs.current[c.id]) starRefs.current[c.id] = []
                  starRefs.current[c.id][idx] = el
                }}
                className="hanakage-star-twinkle transition-opacity duration-300"
                style={{
                  animationDelay: `${idx * 0.4}s`,
                  transformOrigin: "center",
                  color: starGlow,
                  opacity: isActive ? 1 : 0.35,
                }}
              >
                <path
                  d="M 0,-4.5 Q 0,0 4.5,0 Q 0,0 0,4.5 Q 0,0 -4.5,0 Q 0,0 0,-4.5 Z"
                  fill={activeColor}
                  fillOpacity={isActive ? 0.95 : 0.4}
                  filter="url(#celestial-glow)"
                />
                <circle cx="0" cy="0" r="1.2" fill="#ffffff" opacity={isActive ? 1 : 0.6} />
              </g>
            ))}

            {/* Target Sacred Star Anchor */}
            <g
              ref={(el) => {
                targetStarRefs.current[c.id] = el
              }}
              className="hanakage-star-twinkle transition-opacity duration-300"
              style={{ opacity: isActive ? 1 : 0 }}
            >
              <circle cx="0" cy="0" r="3.5" fill={activeColor} filter="url(#celestial-glow)" />
              <circle cx="0" cy="0" r="1.5" fill="#ffffff" />
            </g>
          </g>
        )
      })}
    </svg>
  )
}

/** Ambient floating elements: 3D Orizuru & Kinpaku (light) or Kaidan Cursed Ofuda, Lurking Eyes & Crimson Onibi Flames (dark) */
function CourtyardAmbientParticles({
  isDark,
  mouseOffset,
}: {
  isDark: boolean
  mouseOffset: { x: number; y: number }
}) {
  const [poppedIds, setPoppedIds] = useState<number[]>([])
  const [burstingIds, setBurstingIds] = useState<number[]>([])
  const [hoveredWispId, setHoveredWispId] = useState<number | null>(null)
  const [spookedEyes, setSpookedEyes] = useState<number[]>([])

  const cranes = [
    { id: 1, top: "16%", left: "24%",  dur: "12s",  delay: "0s",   scale: 0.92, flipX: 1,  driftMul: 16 },
    { id: 2, top: "14%", right: "24%", dur: "13.5s",delay: "2.2s", scale: 0.88, flipX: -1, driftMul: -18 },
    { id: 3, top: "64%", left: "19%",  dur: "11.5s",delay: "1.4s", scale: 0.84, flipX: 1,  driftMul: 14 },
    { id: 4, top: "66%", right: "20%", dur: "14s",  delay: "3.1s", scale: 0.9,  flipX: -1, driftMul: -15 },
    { id: 5, top: "32%", left: "34%",  dur: "15s",  delay: "4.5s", scale: 0.78, flipX: 1,  driftMul: 12 },
  ]

  const ofudas = [
    { id: 301, top: "16%", left: "24%",  kanji: "呪", dur: "6.4s", delay: "0.2s", rot: "-6deg", driftMul: 14 },
    { id: 302, top: "15%", right: "24%", kanji: "封", dur: "7.2s", delay: "1.8s", rot: "5deg",  driftMul: -15 },
    { id: 303, top: "66%", left: "20%",  kanji: "鬼", dur: "6.8s", delay: "1.0s", rot: "4deg",  driftMul: 13 },
    { id: 304, top: "64%", right: "21%", kanji: "祟", dur: "7.6s", delay: "2.5s", rot: "-5deg", driftMul: -13 },
  ]

  const lurkingEyes = [
    { id: 401, top: "12%", left: "36%",  delay: "0.5s", driftMul: 8 },
    { id: 402, top: "24%", right: "32%", delay: "2.4s", driftMul: -8 },
    { id: 403, top: "74%", left: "35%",  delay: "4.1s", driftMul: 6 },
    { id: 404, top: "72%", right: "34%", delay: "1.6s", driftMul: -6 },
  ]

  const sunOrbs = [
    { id: 101, top: "24%", left: "15%",  dur: "4.8s", delay: "0.3s", size: "w-7 h-7 sm:w-8 sm:h-8", driftMul: 20 },
    { id: 102, top: "28%", right: "16%", dur: "5.4s", delay: "1.4s", size: "w-6 h-6 sm:w-8 sm:h-8", driftMul: -18 },
    { id: 103, top: "54%", left: "30%",  dur: "5.0s", delay: "0.8s", size: "w-6 h-6 sm:w-7 sm:h-7", driftMul: 14 },
    { id: 104, top: "56%", right: "30%", dur: "6.0s", delay: "2.1s", size: "w-6 h-6 sm:w-7 sm:h-7", driftMul: -16 },
    { id: 105, top: "78%", left: "34%",  dur: "4.6s", delay: "1.8s", size: "w-7 h-7 sm:w-8 sm:h-8", driftMul: 12 },
  ]

  const wisps = [
    { id: 201, left: "15%", top: "30%", size: "w-10 h-10 sm:w-12 sm:h-12", src: "/images/courtyard/onibi-crimson.png", anim: "hanakage-courtyard-wisp-a", dur: "8.2s", delay: "0s",   driftMul: 24 },
    { id: 202, left: "77%", top: "25%", size: "w-9 h-9 sm:w-11 sm:h-11",   src: "/images/courtyard/onibi-crimson.png", anim: "hanakage-courtyard-wisp-b", dur: "9.4s", delay: "1.2s", driftMul: -22 },
    { id: 203, left: "24%", top: "66%", size: "w-9 h-9 sm:w-10 sm:h-10",   src: "/images/gate/onibi-wisp.png",         anim: "hanakage-courtyard-wisp-b", dur: "7.8s", delay: "0.6s", driftMul: 18 },
    { id: 204, left: "78%", top: "61%", size: "w-10 h-10 sm:w-12 sm:h-12", src: "/images/courtyard/onibi-crimson.png", anim: "hanakage-courtyard-wisp-a", dur: "8.8s", delay: "2.0s", driftMul: -20 },
    { id: 205, left: "32%", top: "23%", size: "w-8 h-8 sm:w-10 sm:h-10",   src: "/images/courtyard/onibi-crimson.png", anim: "hanakage-courtyard-wisp-a", dur: "10.2s",delay: "1.5s", driftMul: 16 },
    { id: 206, left: "63%", top: "72%", size: "w-8 h-8 sm:w-10 sm:h-10",   src: "/images/gate/onibi-wisp.png",         anim: "hanakage-courtyard-wisp-b", dur: "9.6s", delay: "2.7s", driftMul: -16 },
  ]

  const triggerBurst = (id: number, x: number, y: number, count: number) => {
    setBurstingIds((b) => [...b, id])
    window.dispatchEvent(new CustomEvent("hanakage:sparkburst", { detail: { x, y, count } }))
    setTimeout(() => setBurstingIds((b) => b.filter((v) => v !== id)), 650)
  }

  const handlePop = (id: number, kind: "crane" | "orb" | "wisp" | "ofuda", e: React.MouseEvent) => {
    e.stopPropagation()
    if (kind === "wisp") {
      playZenSound("flame", true)
      playZenSound("chime", true)
      triggerBurst(id, e.clientX, e.clientY, 18)
      window.dispatchEvent(
        new CustomEvent("hanakage:wind", {
          detail: { dir: e.clientX < window.innerWidth / 2 ? 1 : -1, speed: 3.6 },
        })
      )
    } else if (kind === "ofuda") {
      playZenSound("flame", true)
      playZenSound("paper", true)
      triggerBurst(id, e.clientX, e.clientY, 16)
    } else {
      playZenSound(kind === "crane" ? "paper" : "chime", isDark)
      if (kind === "crane") {
        playZenSound("chime", isDark)
      }
    }
    setPoppedIds((p) => [...p, id])
    setTimeout(() => setPoppedIds((p) => p.filter((x) => x !== id)), 2600)
  }

  const handleSpookEye = (eyeId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    if (spookedEyes.includes(eyeId)) return
    playZenSound("flame", true)
    window.dispatchEvent(
      new CustomEvent("hanakage:sparkburst", {
        detail: { x: e.clientX, y: e.clientY, count: 10 },
      })
    )
    setSpookedEyes((prev) => [...prev, eyeId])
    setTimeout(() => setSpookedEyes((prev) => prev.filter((id) => id !== eyeId)), 4500)
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-[15] overflow-hidden">
      {isDark ? (
        /* ── Dark (Kaidan Horror): Lurking Eyes, Burning Cursed Ofuda Talismans, & Blood Onibi Flames ── */
        <>
          {/* Spectral kanji drifting faintly in deep shadow */}
          {[
            { char: "呪", top: "14%", left: "14%" },
            { char: "鬼", top: "18%", right: "14%" },
            { char: "怨", bottom: "16%", left: "16%" },
            { char: "影", bottom: "18%", right: "16%" },
          ].map((k, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className="absolute font-serif font-black text-5xl sm:text-7xl select-none pointer-events-none"
              style={{
                top: k.top,
                bottom: k.bottom,
                left: k.left,
                right: k.right,
                color: "rgba(185, 28, 28, 0.09)",
                textShadow: "0 0 22px rgba(127, 29, 29, 0.18)",
                animation: `hanakage-blood-pulse ${6 + idx}s ease-in-out ${idx * 1.1}s infinite`,
              }}
            >
              {k.char}
            </span>
          ))}

          {/* Eerie lurking Shiro Oni slit eyes peeking out of the dark corners */}
          {lurkingEyes.map((eye) => {
            if (spookedEyes.includes(eye.id)) return null
            const pos: React.CSSProperties = {
              top: eye.top,
              left: eye.left,
              right: eye.right,
            }
            return (
              <div
                key={eye.id}
                className="absolute flex items-center gap-2.5 cursor-pointer pointer-events-auto p-2 opacity-75 hover:opacity-100 hover:scale-125 transition-all duration-200"
                style={{
                  ...pos,
                  transform: `translate(${mouseOffset.x * eye.driftMul * 0.04}px, ${mouseOffset.y * eye.driftMul * 0.03}px)`,
                }}
                onMouseEnter={(e) => handleSpookEye(eye.id, e)}
                onClick={(e) => handleSpookEye(eye.id, e)}
                title="Something is watching from the dark..."
              >
                <div
                  className="flex items-center gap-2.5"
                  style={{
                    animation: `hanakage-eyes-blink 6.5s ease-in-out ${eye.delay} infinite`,
                  }}
                >
                  <span
                    className="w-3 h-1.5 rounded-full bg-red-500 rotate-[12deg]"
                    style={{ boxShadow: "0 0 10px 2px rgba(239, 68, 68, 0.85)" }}
                  />
                  <span
                    className="w-3 h-1.5 rounded-full bg-red-500 -rotate-[12deg]"
                    style={{ boxShadow: "0 0 10px 2px rgba(239, 68, 68, 0.85)" }}
                  />
                </div>
              </div>
            )
          })}

          {/* 3D Cursed Ofuda Talismans (click to burn into crimson ash) */}
          {ofudas.map((ofuda) => {
            const isPopped = poppedIds.includes(ofuda.id)
            const isBursting = burstingIds.includes(ofuda.id)
            const pos: React.CSSProperties = {
              top: ofuda.top,
              left: ofuda.left,
              right: ofuda.right,
            }
            return (
              <div
                key={ofuda.id}
                className="absolute"
                style={{
                  ...pos,
                  transform: `translate(${mouseOffset.x * ofuda.driftMul * 0.06}px, ${mouseOffset.y * ofuda.driftMul * 0.05}px) rotate(${ofuda.rot})`,
                  pointerEvents: isPopped ? "none" : "auto",
                }}
              >
                {isBursting && (
                  <div
                    className="absolute -inset-4 rounded-full pointer-events-none"
                    style={{
                      border: "2px solid #ef4444",
                      background: "radial-gradient(circle, rgba(239,68,68,0.5) 0%, rgba(127,29,29,0.22) 55%, transparent 75%)",
                      boxShadow: "0 0 22px rgba(239,68,68,0.85)",
                      animation: "hanakage-wisp-burst 0.65s ease-out forwards",
                    }}
                  />
                )}
                {!isPopped && (
                  <div
                    className="relative w-7 sm:w-8 cursor-pointer transition-transform duration-200 hover:scale-125 active:scale-110"
                    style={{
                      animation: `hanakage-ofuda-float ${ofuda.dur} ${ofuda.delay} ease-in-out infinite`,
                      filter: "drop-shadow(0 8px 14px rgba(0, 0, 0, 0.9)) drop-shadow(0 0 8px rgba(185, 28, 28, 0.35))",
                    }}
                    onClick={(e) => handlePop(ofuda.id, "ofuda", e)}
                    title="Cursed Ofuda Talisman – click to burn"
                  >
                    <img
                      src="/images/courtyard/ofuda-yurei.png"
                      alt="Cursed Ofuda Talisman"
                      draggable={false}
                      className="w-full h-auto object-contain select-none pointer-events-none"
                    />
                    <span
                      className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 font-serif font-black text-xs sm:text-sm pointer-events-none select-none"
                      style={{
                        color: "#991b1b",
                        textShadow: "0 0 4px rgba(239,68,68,0.35)",
                      }}
                    >
                      {ofuda.kanji}
                    </span>
                  </div>
                )}
              </div>
            )
          })}

          {/* Wandering Blood-Crimson & Ghostly Onibi Spirit Flames */}
          {wisps.map((wisp) => {
            const isPopped = poppedIds.includes(wisp.id)
            const isBursting = burstingIds.includes(wisp.id)
            const isWispHovered = hoveredWispId === wisp.id
            return (
              <div
                key={wisp.id}
                className={`absolute ${wisp.size}`}
                style={{
                  left: wisp.left,
                  top: wisp.top,
                  transform: `translate(${mouseOffset.x * wisp.driftMul * 0.06}px, ${mouseOffset.y * wisp.driftMul * 0.05}px)`,
                  pointerEvents: isPopped ? "none" : "auto",
                }}
              >
                {isBursting && (
                  <div
                    className="absolute inset-0 rounded-full pointer-events-none"
                    style={{
                      border: "2px solid #ef4444",
                      background: "radial-gradient(circle, rgba(255,110,60,0.52) 0%, rgba(185,28,28,0.28) 55%, transparent 75%)",
                      boxShadow: "0 0 24px rgba(239,68,68,0.9)",
                      animation: "hanakage-wisp-burst 0.65s ease-out forwards",
                    }}
                  />
                )}

                {!isPopped && (
                  <div
                    className="w-full h-full cursor-pointer transition-transform duration-200"
                    style={{
                      transform: isWispHovered ? "scale(1.4)" : "scale(1)",
                    }}
                    onMouseEnter={() => {
                      setHoveredWispId(wisp.id)
                      playZenSound("flame", true)
                    }}
                    onMouseLeave={() => setHoveredWispId((cur) => (cur === wisp.id ? null : cur))}
                    onClick={(e) => handlePop(wisp.id, "wisp", e)}
                    title="Cursed Onibi Flame – hover to flare, click to unleash blood ember gust"
                  >
                    <div
                      className="w-full h-full"
                      style={{
                        animation: `${wisp.anim} ${wisp.dur} ease-in-out ${wisp.delay} infinite`,
                      }}
                    >
                      <img
                        src={wisp.src}
                        alt="Onibi Spirit Flame"
                        draggable={false}
                        className="w-full h-full object-contain select-none pointer-events-none mix-blend-screen transition-all duration-200"
                        style={{
                          filter: isWispHovered
                            ? "drop-shadow(0 0 24px rgba(239,68,68,0.98)) drop-shadow(0 0 10px rgba(255,180,100,0.7)) brightness(1.35)"
                            : "drop-shadow(0 0 12px rgba(220,38,38,0.72))",
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </>
      ) : (
        /* ── Light: Interactive 3D Origami Orizuru Cranes & Kinpaku Sun-Orbs ── */
        <>
          {cranes.map((crane) => {
            const isPopped = poppedIds.includes(crane.id)
            if (isPopped) return null
            const pos: React.CSSProperties = {
              top: crane.top,
              left: crane.left,
              right: crane.right,
            }
            return (
              <div
                key={crane.id}
                className="absolute cursor-pointer pointer-events-auto transition-transform duration-300 hover:scale-125 active:scale-110"
                style={{
                  ...pos,
                  transform: `scale(${crane.scale}) translate(${mouseOffset.x * crane.driftMul * 0.06}px, ${mouseOffset.y * crane.driftMul * 0.05}px)`,
                }}
                onClick={(e) => handlePop(crane.id, "crane", e)}
                title="Orizuru Paper Crane – click to chime & send aloft"
              >
                <div
                  style={{
                    animation: `hanakage-courtyard-orizuru ${crane.dur} ${crane.delay} ease-in-out infinite`,
                  }}
                >
                  <img
                    src="/images/courtyard/orizuru-hanami.png"
                    alt="3D Orizuru Origami Crane"
                    draggable={false}
                    className="w-9 h-7 sm:w-11 sm:h-8 object-contain select-none pointer-events-none"
                    style={{
                      transform: `scaleX(${crane.flipX})`,
                      filter: "drop-shadow(0 6px 10px rgba(96, 58, 28, 0.25))",
                    }}
                  />
                </div>
              </div>
            )
          })}

          {sunOrbs.map((orb) => {
            const isPopped = poppedIds.includes(orb.id)
            if (isPopped) return null
            const pos: React.CSSProperties = {
              top: orb.top,
              left: orb.left,
              right: orb.right,
            }
            return (
              <div
                key={orb.id}
                className={`absolute ${orb.size} cursor-pointer pointer-events-auto transition-transform duration-300 hover:scale-150 active:scale-125`}
                style={{
                  ...pos,
                  transform: `translate(${mouseOffset.x * orb.driftMul * 0.05}px, ${mouseOffset.y * orb.driftMul * 0.04}px)`,
                }}
                onClick={(e) => handlePop(orb.id, "orb", e)}
                title="Kinpaku Sun Spark – click to chime"
              >
                <img
                  src="/images/courtyard/kinpaku-orb.png"
                  alt="Kinpaku Sun Spark"
                  draggable={false}
                  className="w-full h-full object-contain select-none pointer-events-none"
                  style={{
                    animation: `hanakage-courtyard-sunmote ${orb.dur} ${orb.delay} ease-in-out infinite`,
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

/** Click ripple burst that plays when an artifact is activated */
function ClickRipple({
  active,
  isDark,
}: {
  active: boolean
  isDark: boolean
}) {
  if (!active) return null
  return (
    <div
      className="absolute inset-0 rounded-full pointer-events-none z-50"
      style={{
        border: `2.5px solid ${isDark ? "#dc2626" : "#b23a2e"}`,
        animation: "hanakage-ripple-expand 0.65s ease-out forwards",
        boxShadow: `0 0 18px ${isDark ? "rgba(220,38,38,0.75)" : "rgba(178,58,46,0.5)"}`,
      }}
      aria-hidden="true"
    />
  )
}

/** Reusable plaque label shown below each shrine artifact */
function ArtifactLabel({
  kanji, name, sub, active, isDark,
}: {
  kanji: string; name: string; sub: string; active: boolean; isDark: boolean
}) {
  return (
    <div
      className={`mt-1 sm:mt-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full border text-center transition-all duration-300 backdrop-blur-md ${
        active
          ? "scale-105 sm:scale-110 shadow-xl"
          : "opacity-95 scale-100 shadow-sm"
      }`}
      style={{
        borderColor: active
          ? isDark ? "#ef4444" : "var(--accent-seal)"
          : isDark ? "rgba(220, 38, 38, 0.34)" : "var(--border-color)",
        background: active
          ? isDark ? "rgba(127, 29, 29, 0.38)" : "rgba(178, 58, 46, 0.18)"
          : isDark ? "rgba(16, 11, 14, 0.88)" : "rgba(251,245,234,0.9)",
        boxShadow: active
          ? isDark
            ? "0 0 20px rgba(220, 38, 38, 0.45)"
            : "0 0 20px rgba(178, 58, 46, 0.35)"
          : isDark
            ? "0 4px 14px rgba(0, 0, 0, 0.65)"
            : undefined,
        color: "var(--text-primary)",
      }}
    >
      <div className="flex items-center justify-center gap-1 sm:gap-1.5 font-bold text-[11px] sm:text-sm">
        <span
          className="px-1 py-0.5 rounded text-[10px] sm:text-[11px]"
          style={{
            background: active
              ? isDark ? "rgba(220, 38, 38, 0.25)" : "rgba(178, 58, 46, 0.15)"
              : "transparent",
            color: isDark ? "#f87171" : "var(--accent-seal)",
            fontFamily: "var(--font-heading)",
          }}
        >
          {kanji}
        </span>
        <span className="tracking-wide">{name}</span>
      </div>
      <p className="text-[9px] sm:text-[10px] opacity-70 font-mono mt-0.5 hidden xs:block">{sub}</p>
    </div>
  )
}

export function ShrineCourtyard() {
  const { theme } = useHanakageTheme()
  const { profile, loading } = usePortfolioData()
  const isDark = theme === "yurei"

  const [mounted, setMounted] = useState(false)
  const [activeShrine, setActiveShrine] = useState<ShrineId | null>(null)
  const [hoveredShrine, setHoveredShrine] = useState<ShrineId | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 })
  // Normalized -1..1 for sharper per-element parallax (like shoji-intro)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [cursorPx, setCursorPx] = useState<{ x: number; y: number } | null>(null)
  const [introKey, setIntroKey] = useState(0)
  const [showIntro, setShowIntro] = useState(true)
  // Track which shrine just got clicked for ripple animation
  const [rippleShrine, setRippleShrine] = useState<ShrineId | null>(null)
  const activeShrineRef = useRef(activeShrine)
  activeShrineRef.current = activeShrine

  // Dynamic constellation anchors tracking each artifact in real time
  const mainRef = useRef<HTMLDivElement>(null)
  const heroAnchorRef = useRef<HTMLDivElement>(null)
  const skillsAnchorRef = useRef<HTMLDivElement>(null)
  const projectsAnchorRef = useRef<HTMLDivElement>(null)
  const aboutAnchorRef = useRef<HTMLDivElement>(null)
  const contactAnchorRef = useRef<HTMLDivElement>(null)
  const experienceAnchorRef = useRef<HTMLDivElement>(null)

  const anchors = {
    hero: heroAnchorRef,
    skills: skillsAnchorRef,
    projects: projectsAnchorRef,
    about: aboutAnchorRef,
    contact: contactAnchorRef,
    experience: experienceAnchorRef,
  }

  const triggerIntroReplay = () => {
    setIntroKey((k) => k + 1)
    setShowIntro(true)
  }

  // Parallax tilt based on cursor (paused when chamber modal is active to ensure silky smooth 120 FPS scrolling)
  useEffect(() => {
    setMounted(true)

    function handleMouseMove(e: MouseEvent) {
      if (activeShrineRef.current) return
      const x = (e.clientX / window.innerWidth - 0.5) * 20
      const y = (e.clientY / window.innerHeight - 0.5) * 15
      setMouseOffset({ x, y })
      setCursorPx({ x: e.clientX, y: e.clientY })
      // Normalized -1..1
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      })
    }

    window.addEventListener("mousemove", handleMouseMove, { passive: true })
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  const handleHoverShrine = (id: ShrineId | null) => {
    setHoveredShrine(id)
    if (id && soundEnabled) {
      if (id === "hero") playZenSound("wood", isDark)
      else if (id === "about") playZenSound("water", isDark)
      else if (id === "experience") playZenSound("wood", isDark)
      else if (id === "skills") playZenSound("bamboo", isDark)
      else if (id === "projects") playZenSound("chime", isDark)
      else if (id === "contact") playZenSound("flame", isDark)
    }
  }

  const handleOpenShrine = useCallback((id: ShrineId) => {
    // Trigger ripple effect
    setRippleShrine(id)
    setTimeout(() => setRippleShrine(null), 700)

    if (soundEnabled) {
      if (id === "about") playZenSound("water", isDark)
      else if (id === "experience") playZenSound("wood", isDark)
      else if (id === "projects") playZenSound("wood", isDark)
      else if (id === "skills") playZenSound("bamboo", isDark)
      else if (id === "contact") playZenSound("flame", isDark)
      else playZenSound("gong", isDark)
    }
    setActiveShrine(id)
  }, [soundEnabled, isDark])

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev
      if (next) playZenSound("chime", isDark)
      return next
    })
  }

  // Parallax helpers: each artifact gets its own depth multiplier
  // Positive = moves in mouse direction; Negative = moves opposite (counter-parallax)
  const px = (mul: number) => `${mousePos.x * mul}px`
  const py = (mul: number) => `${mousePos.y * mul}px`

  return (
    <div className="relative w-screen h-screen overflow-hidden flex flex-col justify-between select-none">
      {/* Top HUD Navigation Bar */}
      {/* Top HUD Navigation Bar */}
      <header className="relative z-30 px-3 sm:px-8 pt-3 sm:pt-5 pb-2 flex items-center justify-between">
        {/* Shrine Garden Crest & Profile Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div
            className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg border text-[10px] sm:text-xs font-bold tracking-widest uppercase transition-all shadow-md backdrop-blur-md shrink-0"
            style={{
              borderColor: isDark ? "var(--accent-ghost, #7a6fa3)" : "var(--accent-seal)",
              color: isDark ? "var(--accent-ghost, #7a6fa3)" : "var(--accent-seal)",
              background: isDark ? "rgba(21, 18, 16, 0.75)" : "rgba(251, 245, 234, 0.8)",
              fontFamily: "var(--font-heading)",
            }}
          >
            花影神社
          </div>
          <div className="min-w-0">
            <h1
              className="text-xs sm:text-base font-bold tracking-wide truncate max-w-[120px] xs:max-w-[180px] sm:max-w-none"
              style={{ fontFamily: "var(--font-heading)", color: "var(--text-primary)" }}
            >
              {!loading && (profile?.name || "Hanakage Portfolio")}
            </h1>
            <p className="text-[11px] opacity-60 hidden sm:block font-mono" style={{ color: "var(--text-muted)" }}>
              {isDark ? "幽霊の庭園 ・ Ghost Shrine Courtyard" : "桜の境内 ・ Zen Temple Courtyard"}
            </p>
          </div>
        </div>

        {/* Right HUD Controls: Sound, Theme, Admin */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className="p-2 sm:p-2.5 rounded-full border backdrop-blur-md transition-transform duration-200 hover:scale-110 active:scale-95 shadow-sm"
            style={{
              borderColor: "var(--border-color)",
              background: isDark ? "rgba(21, 18, 16, 0.75)" : "rgba(251, 245, 234, 0.8)",
              color: "var(--text-primary)",
            }}
            aria-label={soundEnabled ? "Nonaktifkan Suara" : "Aktifkan Suara"}
            title={soundEnabled ? "Suara Kuil: Aktif" : "Suara Kuil: Hening"}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 opacity-50" />
            )}
          </button>

          {/* Katana Slash Shoji Intro Replay Button */}
          <button
            onClick={triggerIntroReplay}
            className="p-2 sm:p-2.5 rounded-full border backdrop-blur-md transition-transform duration-200 hover:scale-110 active:scale-95 shadow-sm group cursor-pointer"
            style={{
              borderColor: "var(--border-color)",
              background: isDark ? "rgba(21, 18, 16, 0.75)" : "rgba(251, 245, 234, 0.8)",
              color: "var(--text-primary)",
            }}
            aria-label="Tebas & Buka Pintu Shoji"
            title="Tebas & Buka Pintu Shoji (Intro Sinematik)"
          >
            <Sword className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:-rotate-45" />
          </button>

          {/* Admin CMS Portal Link */}
          <Link
            href="/admin"
            className="p-2 sm:p-2.5 rounded-full border backdrop-blur-md transition-transform duration-200 hover:scale-110 active:scale-95 shadow-sm"
            style={{
              borderColor: "var(--border-color)",
              background: isDark ? "rgba(21, 18, 16, 0.75)" : "rgba(251, 245, 234, 0.8)",
              color: "var(--text-primary)",
            }}
            aria-label="Panel Kelola Admin"
            title="Panel Kelola Admin"
          >
            <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Link>

          {/* Graphics Quality Settings */}
          <GraphicsSettingsToggle />

          {/* Andon Lantern Theme Toggle */}
          <ThemeToggle inline />
        </div>
      </header>

      {/* Main Interactive Courtyard Stage (Zen Garden Space) */}
      <main
        ref={mainRef}
        className="relative flex-1 w-full overflow-hidden"
        style={{
          transform: `translate(${mouseOffset.x * 0.4}px, ${mouseOffset.y * 0.4}px)`,
          transition: "transform 0.8s ease-out",
        }}
      >
        {/* Background Zen Garden concentric gravel sand pattern (枯山水 - Karesansui)
            Centered directly behind the Torii Gate focal point */}
        <div
          className="absolute inset-4 sm:inset-8 rounded-3xl pointer-events-none border border-current/10 hanakage-karesansui-ambient"
          style={{
            backgroundImage: `repeating-radial-gradient(circle at 50% 36%, transparent 0, transparent 24px, currentColor 24px, currentColor 26px)`,
            maskImage: "radial-gradient(ellipse 68% 60% at 50% 38%, black 42%, transparent 82%)",
            WebkitMaskImage: "radial-gradient(ellipse 68% 60% at 50% 38%, black 42%, transparent 82%)",
            color: isDark ? "rgba(205,40,48,0.62)" : "rgba(178,58,46,0.5)",
            // Deepest background layer — moves slightly opposite to mouse (counter-parallax)
            transform: `translate(${px(-3)}, ${py(-2)})`,
            transition: "transform 1.2s ease-out",
          }}
          aria-hidden="true"
        />

        {/* Warm Komorebi diagonal sunbeams (Hanami) vs Blood-Moon Fog & Darkness Veil (Yūrei) */}
        {!isDark ? (
          <div
            className="absolute inset-0 pointer-events-none z-[2]"
            style={{
              background:
                "linear-gradient(122deg, rgba(255, 224, 152, 0.22) 4%, transparent 26%, rgba(255, 232, 178, 0.16) 48%, transparent 68%, rgba(255, 218, 148, 0.14) 88%)",
              transform: `translate(${px(-2)}, ${py(-1.5)})`,
              transition: "transform 1s ease-out",
            }}
            aria-hidden="true"
          />
        ) : (
          <>
            <div
              className="absolute -inset-8 pointer-events-none z-[2]"
              style={{
                background:
                  "radial-gradient(ellipse 46% 36% at 50% 34%, rgba(127, 29, 29, 0.22) 0%, transparent 66%), radial-gradient(ellipse 48% 34% at 24% 76%, rgba(88, 16, 24, 0.24) 0%, transparent 72%), radial-gradient(ellipse 48% 34% at 78% 72%, rgba(62, 18, 32, 0.20) 0%, transparent 74%)",
                filter: "blur(20px)",
                animation: "hanakage-mist-flow 12s ease-in-out infinite",
              }}
              aria-hidden="true"
            />
            {/* Kaidan Darkness Veil & Cursor Lantern Flashlight (kept beneath artifacts so shrines stay legible) */}
            <div
              className="fixed inset-0 pointer-events-none z-[14] transition-opacity duration-500"
              style={{
                background: cursorPx
                  ? `radial-gradient(circle 380px at ${cursorPx.x}px ${cursorPx.y}px, rgba(220, 38, 38, 0.08) 0%, rgba(6, 3, 8, 0.18) 54%, rgba(3, 1, 5, 0.44) 100%)`
                  : "radial-gradient(circle 420px at 50% 38%, rgba(185, 28, 28, 0.08) 0%, rgba(6, 3, 8, 0.22) 55%, rgba(3, 1, 5, 0.46) 100%)",
              }}
              aria-hidden="true"
            />
          </>
        )}

        {/* CelestialConstellation: Japanese mystical star map (Seishuku 星宿) dynamically tracking all artifacts */}
        <CelestialConstellation
          hoveredShrine={hoveredShrine}
          isDark={isDark}
          mainRef={mainRef}
          anchors={anchors}
        />

        {/* Ambient Floating Particles (Sakura / Onibi) */}
        <CourtyardAmbientParticles isDark={isDark} mouseOffset={mouseOffset} />

        {/* 1. CENTER: Gerbang Torii (Home / 始) — Centered on Karesansui bullseye & Constellation hub */}
        <div
          className="absolute top-[38%] sm:top-[36%] left-1/2 z-20 flex flex-col items-center cursor-pointer group"
          onMouseEnter={() => handleHoverShrine("hero")}
          onMouseLeave={() => handleHoverShrine(null)}
          onClick={() => handleOpenShrine("hero")}
          style={{
            transform: `translate(calc(-50% + ${px(7)}), calc(-50% + ${py(5)}))`,
            transition: "transform 0.35s ease-out",
          }}
        >
          <div
            className="relative z-10 transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-2"
            style={{
              animation: "hanakage-artifact-bob 4.2s ease-in-out infinite",
            }}
          >
            {/* Sumi-e Ensō Aura centered around the Torii Gate itself (not the label) */}
            {hoveredShrine === "hero" && (
              <div
                className="absolute -inset-6 sm:-inset-10 pointer-events-none z-0 hanakage-sumi-enso flex items-center justify-center"
                aria-hidden="true"
              >
                <svg viewBox="0 0 200 200" className="w-full h-full opacity-65">
                  <circle
                    cx="100"
                    cy="100"
                    r="82"
                    fill="none"
                    stroke={isDark ? "#dc2626" : "#b23a2e"}
                    strokeWidth="3.2"
                    strokeDasharray="430 70"
                    strokeLinecap="round"
                    style={{ filter: "blur(1px)" }}
                  />
                </svg>
              </div>
            )}
            {/* Click Ripple */}
            <ClickRipple active={rippleShrine === "hero"} isDark={isDark} />
            {/* Dynamic Constellation Anchor */}
            <div
              ref={heroAnchorRef}
              className="absolute top-[50%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 pointer-events-none opacity-0"
              aria-hidden="true"
            />
            <ToriiGateArtifact isHovered={hoveredShrine === "hero"} />
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 sm:mt-2 whitespace-nowrap z-20">
            <ArtifactLabel
              kanji="壱・始"
              name="Home & Profile"
              sub="Torii Shrine Gate"
              active={hoveredShrine === "hero"}
              isDark={isDark}
            />
          </div>
        </div>

        {/* 2. TOP LEFT: Kotak Omikuji (Skills / 印) — Nearest layer, moves fastest */}
        <div
          className="absolute top-[4%] sm:top-[6%] left-[6%] sm:left-[8%] z-20 flex flex-col items-center cursor-pointer group"
          onMouseEnter={() => handleHoverShrine("skills")}
          onMouseLeave={() => handleHoverShrine(null)}
          onClick={() => handleOpenShrine("skills")}
          style={{
            transform: `translate(${px(-14)}, ${py(-10)})`,
            transition: "transform 0.3s ease-out",
          }}
        >
          {/* Sumi-e Ensō Aura on hover */}
          {hoveredShrine === "skills" && (
            <div
              className="absolute -inset-8 sm:-inset-12 pointer-events-none z-0 hanakage-sumi-enso flex items-center justify-center"
              aria-hidden="true"
            >
              <svg viewBox="0 0 200 200" className="w-full h-full opacity-65">
                <circle
                  cx="100"
                  cy="100"
                  r="76"
                  fill="none"
                  stroke={isDark ? "#dc2626" : "#b23a2e"}
                  strokeWidth="3.5"
                  strokeDasharray="400 80"
                  strokeLinecap="round"
                  style={{ filter: "blur(1px)" }}
                />
              </svg>
            </div>
          )}
          <ClickRipple active={rippleShrine === "skills"} isDark={isDark} />
          <div
            className="relative z-10 transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-2"
            style={{
              animation: "hanakage-artifact-bob 3.5s ease-in-out 0.4s infinite",
            }}
          >
            {/* Dynamic Constellation Anchor: center on fortune box */}
            <div
              ref={skillsAnchorRef}
              className="absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 pointer-events-none opacity-0"
              aria-hidden="true"
            />
            <OmikujiArtifact isHovered={hoveredShrine === "skills"} />
          </div>
          <ArtifactLabel
            kanji="五・印"
            name="Skills"
            sub="Omikuji Fortune Box"
            active={hoveredShrine === "skills"}
            isDark={isDark}
          />
        </div>

        {/* 3. TOP RIGHT: Pohon & Papan Ema (Projects / 卷) */}
        <div
          className="absolute top-[4%] sm:top-[6%] right-[6%] sm:right-[8%] z-20 flex flex-col items-center cursor-pointer group"
          onMouseEnter={() => handleHoverShrine("projects")}
          onMouseLeave={() => handleHoverShrine(null)}
          onClick={() => handleOpenShrine("projects")}
          style={{
            transform: `translate(${px(14)}, ${py(-10)})`,
            transition: "transform 0.3s ease-out",
          }}
        >
          {/* Sumi-e Ensō Aura on hover */}
          {hoveredShrine === "projects" && (
            <div
              className="absolute -inset-8 sm:-inset-12 pointer-events-none z-0 hanakage-sumi-enso flex items-center justify-center"
              aria-hidden="true"
            >
              <svg viewBox="0 0 200 200" className="w-full h-full opacity-65">
                <circle
                  cx="100"
                  cy="100"
                  r="76"
                  fill="none"
                  stroke={isDark ? "#dc2626" : "#b23a2e"}
                  strokeWidth="3.5"
                  strokeDasharray="400 80"
                  strokeLinecap="round"
                  style={{ filter: "blur(1px)" }}
                />
              </svg>
            </div>
          )}
          <ClickRipple active={rippleShrine === "projects"} isDark={isDark} />
          <div
            className="relative z-10 transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-2"
            style={{
              animation: "hanakage-artifact-bob 3.8s ease-in-out 1.1s infinite",
            }}
          >
            {/* Dynamic Constellation Anchor: center on main Ema tablet */}
            <div
              ref={projectsAnchorRef}
              className="absolute top-[56%] left-[47%] -translate-x-1/2 -translate-y-1/2 w-1 h-1 pointer-events-none opacity-0"
              aria-hidden="true"
            />
            <EmaWallArtifact isHovered={hoveredShrine === "projects"} />
          </div>
          <ArtifactLabel
            kanji="四・卷"
            name="Projects"
            sub="Ema Votive Plaque"
            active={hoveredShrine === "projects"}
            isDark={isDark}
          />
        </div>

        {/* 4. MID LEFT: Bejana Air Chōzubachi (About Me / 影) */}
        <div
          className="absolute top-[34%] sm:top-[40%] left-[2%] sm:left-[4%] z-20 flex flex-col items-center cursor-pointer group"
          onMouseEnter={() => handleHoverShrine("about")}
          onMouseLeave={() => handleHoverShrine(null)}
          onClick={() => handleOpenShrine("about")}
          style={{
            transform: `translate(${px(-10)}, ${py(-5)})`,
            transition: "transform 0.4s ease-out",
          }}
        >
          {/* Sumi-e Ensō Aura on hover */}
          {hoveredShrine === "about" && (
            <div
              className="absolute -inset-8 sm:-inset-12 pointer-events-none z-0 hanakage-sumi-enso flex items-center justify-center"
              aria-hidden="true"
            >
              <svg viewBox="0 0 200 200" className="w-full h-full opacity-65">
                <circle
                  cx="100"
                  cy="100"
                  r="76"
                  fill="none"
                  stroke={isDark ? "#dc2626" : "#b23a2e"}
                  strokeWidth="3.5"
                  strokeDasharray="400 80"
                  strokeLinecap="round"
                  style={{ filter: "blur(1px)" }}
                />
              </svg>
            </div>
          )}
          <ClickRipple active={rippleShrine === "about"} isDark={isDark} />
          <div
            className="relative z-10 transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-2"
            style={{
              animation: "hanakage-artifact-bob 4.6s ease-in-out 0.7s infinite",
            }}
          >
            {/* Dynamic Constellation Anchor: center of water basin */}
            <div
              ref={aboutAnchorRef}
              className="absolute top-[50%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 pointer-events-none opacity-0"
              aria-hidden="true"
            />
            <ChozubachiArtifact isHovered={hoveredShrine === "about"} />
          </div>
          <ArtifactLabel
            kanji="弐・影"
            name="About Me"
            sub="Stone Water Basin"
            active={hoveredShrine === "about"}
            isDark={isDark}
          />
        </div>

        {/* 5. MID RIGHT: Lentera Kasuga Tōrō (Contact / 結) */}
        <div
          className="absolute top-[34%] sm:top-[40%] right-[2%] sm:right-[4%] z-20 flex flex-col items-center cursor-pointer group"
          onMouseEnter={() => handleHoverShrine("contact")}
          onMouseLeave={() => handleHoverShrine(null)}
          onClick={() => handleOpenShrine("contact")}
          style={{
            transform: `translate(${px(10)}, ${py(-5)})`,
            transition: "transform 0.4s ease-out",
          }}
        >
          {/* Sumi-e Ensō Aura on hover */}
          {hoveredShrine === "contact" && (
            <div
              className="absolute -inset-8 sm:-inset-12 pointer-events-none z-0 hanakage-sumi-enso flex items-center justify-center"
              aria-hidden="true"
            >
              <svg viewBox="0 0 200 200" className="w-full h-full opacity-65">
                <circle
                  cx="100"
                  cy="100"
                  r="76"
                  fill="none"
                  stroke={isDark ? "#dc2626" : "#b23a2e"}
                  strokeWidth="3.5"
                  strokeDasharray="400 80"
                  strokeLinecap="round"
                  style={{ filter: "blur(1px)" }}
                />
              </svg>
            </div>
          )}
          <ClickRipple active={rippleShrine === "contact"} isDark={isDark} />
          <div
            className="relative z-10 transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-2"
            style={{
              animation: "hanakage-artifact-bob 5.0s ease-in-out 1.8s infinite",
            }}
          >
            {/* Dynamic Constellation Anchor: center of glowing flame window */}
            <div
              ref={contactAnchorRef}
              className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 pointer-events-none opacity-0"
              aria-hidden="true"
            />
            <ToroLanternArtifact isHovered={hoveredShrine === "contact"} />
          </div>
          <ArtifactLabel
            kanji="六・結"
            name="Contact"
            sub="Kasuga Stone Lantern"
            active={hoveredShrine === "contact"}
            isDark={isDark}
          />
        </div>

        {/* 6. BOTTOM CENTER: Batu Pijakan Taman Zen (Experience / 歩) — deepest in scene, moves least */}
        <div
          className="absolute bottom-[1.5%] sm:bottom-[3%] left-1/2 z-20 flex flex-col items-center cursor-pointer group"
          onMouseEnter={() => handleHoverShrine("experience")}
          onMouseLeave={() => handleHoverShrine(null)}
          onClick={() => handleOpenShrine("experience")}
          style={{
            transform: `translate(calc(-50% + ${px(5)}), ${py(6)})`,
            transition: "transform 0.5s ease-out",
          }}
        >
          {/* Sumi-e Ensō Aura on hover */}
          {hoveredShrine === "experience" && (
            <div
              className="absolute -inset-8 sm:-inset-12 pointer-events-none z-0 hanakage-sumi-enso flex items-center justify-center"
              aria-hidden="true"
            >
              <svg viewBox="0 0 200 200" className="w-full h-full opacity-65">
                <circle
                  cx="100"
                  cy="100"
                  r="76"
                  fill="none"
                  stroke={isDark ? "#dc2626" : "#b23a2e"}
                  strokeWidth="3.5"
                  strokeDasharray="400 80"
                  strokeLinecap="round"
                  style={{ filter: "blur(1px)" }}
                />
              </svg>
            </div>
          )}
          <ClickRipple active={rippleShrine === "experience"} isDark={isDark} />
          <div
            className="relative z-10 transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-2"
            style={{
              animation: "hanakage-artifact-bob 4.0s ease-in-out 2.2s infinite",
            }}
          >
            {/* Dynamic Constellation Anchor: center of main stepping stone */}
            <div
              ref={experienceAnchorRef}
              className="absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 pointer-events-none opacity-0"
              aria-hidden="true"
            />
            <SteppingStonesArtifact isHovered={hoveredShrine === "experience"} />
          </div>
          <ArtifactLabel
            kanji="参・歩"
            name="Experience"
            sub="Stepping Stone Path"
            active={hoveredShrine === "experience"}
            isDark={isDark}
          />
        </div>
      </main>

      {/* Zen Garden Ambient Exploration Footer */}
      <footer className="relative z-30 px-3 pb-3 sm:pb-6 flex flex-col items-center gap-2 select-none pointer-events-none">
        <div
          className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs tracking-wider sm:tracking-widest px-3 sm:px-4 py-1 sm:py-1.5 rounded-full border backdrop-blur-md transition-all duration-300 pointer-events-auto shadow-md max-w-[92vw] truncate"
          style={{
            borderColor: hoveredShrine
              ? isDark
                ? "var(--accent-ghost, #9b8fd4)"
                : "var(--accent-seal)"
              : "var(--border-color)",
            background: isDark ? "rgba(18, 16, 14, 0.85)" : "rgba(251, 245, 234, 0.85)",
            color: "var(--text-primary)",
            fontFamily: "var(--font-heading)",
          }}
        >
          <Sparkles
            className="w-3.5 h-3.5 animate-pulse"
            style={{ color: isDark ? "#f87171" : "var(--accent-seal)" }}
          />
          <span>
            {hoveredShrine
              ? `Constellation Linked: ${SHRINES.find((s) => s.id === hoveredShrine)?.name} (Click to enter)`
              : "Touch shrine artifacts to link the Hanakage constellations"}
          </span>
        </div>
      </footer>

      {/* Modal / Unfolding Chamber for the selected Shrine */}
      <ShrineChamberModal
        activeShrine={activeShrine}
        onClose={() => setActiveShrine(null)}
        onSelectShrine={(id) => setActiveShrine(id)}
      />

      {/* Shoji Door Entrance Experience: appears on first visit & on manual replay */}
      {showIntro && (
        <ShojiIntro
          key={introKey}
          onComplete={() => setShowIntro(false)}
        />
      )}
    </div>
  )
}
