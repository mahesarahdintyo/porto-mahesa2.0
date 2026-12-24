"use client"

import { useEffect, useRef } from "react"
import { useHanakageTheme } from "./theme-provider"
import { useGraphicsSettings } from "./graphics-provider"

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rotation: number
  rotationSpeed: number
  tumble: number
  tumbleSpeed: number
  swayOffset: number
  swaySpeed: number
  layer: 0 | 1 | 2
  hue: string
  kind: "goldleaf" | "sunmote" | "charash" | "dreadmote" | "bloodember"
  life?: number
  maxLife?: number
}

const KINPAKU_COLORS = ["#D9A13B", "#E8BE5E", "#C88A2B", "#F3D98B"]
const CHAR_ASH_COLORS = ["#1e1518", "#2d191c", "#3c1a1e", "#161216"]

function drawFoilFlake(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  glintColor: string,
  tumble: number
) {
  const tilt = Math.cos(tumble)
  const scaleY = Math.max(0.22, Math.abs(tilt))
  ctx.save()
  ctx.scale(1, scaleY)

  ctx.beginPath()
  ctx.moveTo(0, -size * 0.85)
  ctx.lineTo(size * 0.72, -size * 0.12)
  ctx.lineTo(size * 0.18, size * 0.82)
  ctx.lineTo(-size * 0.68, size * 0.14)
  ctx.closePath()

  ctx.fillStyle = Math.abs(tilt) > 0.84 ? glintColor : color
  ctx.fill()
  ctx.restore()
}

export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { theme } = useHanakageTheme()
  const { config: graphicsConfig } = useGraphicsSettings()
  const themeRef = useRef(theme)
  themeRef.current = theme

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const safeCanvas: HTMLCanvasElement = canvas
    const safeCtx: CanvasRenderingContext2D = ctx

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, graphicsConfig.dpr)

    function resize() {
      if (!safeCanvas || !safeCtx) return
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, graphicsConfig.dpr)
      safeCanvas.width = width * dpr
      safeCanvas.height = height * dpr
      safeCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener("resize", resize)

    const count = reducedMotion ? 0 : graphicsConfig.canvasParticles
    let particles: Particle[] = []

    function spawn(): Particle {
      const layer = Math.floor(Math.random() * 3) as 0 | 1 | 2
      const isDark = themeRef.current === "yurei"

      if (isDark) {
        const roll = Math.random()
        const kind: Particle["kind"] =
          roll < 0.34 ? "bloodember" : roll < 0.56 ? "dreadmote" : "charash"

        const baseSize =
          kind === "charash"
            ? layer === 0
              ? 2.8 + Math.random() * 1.8
              : layer === 1
                ? 3.8 + Math.random() * 2.2
                : 5.0 + Math.random() * 2.4
            : layer === 0
              ? 2.0 + Math.random() * 1.6
              : layer === 1
                ? 2.8 + Math.random() * 1.8
                : 3.8 + Math.random() * 2.2

        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.25,
          vy:
            kind === "charash"
              ? (0.16 + Math.random() * 0.28) * (layer + 1) * 0.45
              : -(0.16 + Math.random() * 0.28) * (layer + 1) * 0.48,
          size: baseSize,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.02,
          tumble: Math.random() * Math.PI * 2,
          tumbleSpeed: 0.02 + Math.random() * 0.03,
          swayOffset: Math.random() * Math.PI * 2,
          swaySpeed: 0.35 + Math.random() * 0.45,
          layer,
          hue:
            kind === "bloodember"
              ? "#dc2626"
              : kind === "dreadmote"
                ? "#7f1d1d"
                : CHAR_ASH_COLORS[Math.floor(Math.random() * CHAR_ASH_COLORS.length)],
          kind,
        }
      }

      // Hanami (light mode): interactive Kinpaku gold-leaf flakes & Komorebi sun motes
      const isSunMote = Math.random() < 0.32
      const baseSize = isSunMote
        ? layer === 0
          ? 2.2 + Math.random() * 1.8
          : layer === 1
            ? 3.2 + Math.random() * 2.2
            : 4.5 + Math.random() * 2.5
        : layer === 0
          ? 3.2 + Math.random() * 2.0
          : layer === 1
            ? 4.6 + Math.random() * 2.6
            : 6.2 + Math.random() * 3.0

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: isSunMote
          ? -(0.12 + Math.random() * 0.22) * (layer + 1) * 0.45
          : (0.18 + Math.random() * 0.32) * (layer + 1) * 0.5,
        size: baseSize,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.025,
        tumble: Math.random() * Math.PI * 2,
        tumbleSpeed: 0.025 + Math.random() * 0.035,
        swayOffset: Math.random() * Math.PI * 2,
        swaySpeed: 0.45 + Math.random() * 0.55,
        layer,
        hue: KINPAKU_COLORS[Math.floor(Math.random() * KINPAKU_COLORS.length)],
        kind: isSunMote ? "sunmote" : "goldleaf",
      }
    }

    particles = Array.from({ length: count }, spawn)

    const mouse = { x: -9999, y: -9999, active: false }

    function handlePointerMove(e: PointerEvent) {
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.active = true
    }
    function handlePointerLeave() {
      mouse.active = false
    }
    window.addEventListener("pointermove", handlePointerMove, { passive: true })
    window.addEventListener("pointerleave", handlePointerLeave, { passive: true })

    let windGust = 0
    let windTimer = 0
    let nextGustAt = 8000 + Math.random() * 7000
    let last = performance.now()
    let rafId = 0

    function spawnBurst(bx: number, by: number, countBurst = 14) {
      const isDark = themeRef.current === "yurei"
      for (let i = 0; i < countBurst; i++) {
        const ang = (Math.PI * 2 * i) / countBurst + (Math.random() - 0.5) * 0.45
        const spd = 1.4 + Math.random() * 3.2
        particles.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (isDark ? 1.2 : 0.6),
          size: 2.5 + Math.random() * 3.0,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.08,
          tumble: Math.random() * Math.PI * 2,
          tumbleSpeed: 0.06,
          swayOffset: Math.random() * Math.PI * 2,
          swaySpeed: 0.9,
          layer: 2,
          hue: isDark ? (i % 3 === 0 ? "#ef4444" : "#b91c1c") : "#F4D078",
          kind: isDark ? (i % 3 === 0 ? "bloodember" : "dreadmote") : "sunmote",
          life: 1.0,
          maxLife: 1.0,
        })
      }
    }

    function handleSparkBurst(e: Event) {
      const ce = e as CustomEvent<{ x?: number; y?: number; count?: number }>
      if (typeof ce.detail?.x === "number" && typeof ce.detail?.y === "number") {
        spawnBurst(ce.detail.x, ce.detail.y, ce.detail.count ?? 14)
      }
    }

    function handlePointerDown(e: PointerEvent) {
      if (themeRef.current === "yurei" && !paused) {
        spawnBurst(e.clientX, e.clientY, 8)
      }
    }

    function handleWindGust(e: Event) {
      const ce = e as CustomEvent<{ dir?: number; speed?: number }>
      const dir = ce.detail?.dir ?? 1
      const speed = ce.detail?.speed ?? 3.2
      windGust = dir * speed
      setTimeout(() => {
        windGust = 0
      }, 1000)
    }
    window.addEventListener("hanakage:wind", handleWindGust)
    window.addEventListener("hanakage:sparkburst", handleSparkBurst)
    window.addEventListener("pointerdown", handlePointerDown, { passive: true })

    // Pause when shrine chamber modal is open — particles hidden behind it anyway
    let paused = false
    const modalObserver = new MutationObserver(() => {
      paused = !!document.querySelector("[role='dialog']")
    })
    modalObserver.observe(document.body, { childList: true, subtree: false })

    function frame(now: number) {
      if (paused) {
        rafId = requestAnimationFrame(frame)
        return
      }

      const dt = Math.min(now - last, 48)
      last = now
      windTimer += dt
      if (windTimer > nextGustAt) {
        windGust = (Math.random() - 0.5) * 1.4
        windTimer = 0
        nextGustAt = 8000 + Math.random() * 7000
        setTimeout(() => {
          windGust = 0
        }, 1200)
      }

      safeCtx.clearRect(0, 0, width, height)

      const isDark = themeRef.current === "yurei"
      const repulseRadius = isDark ? 145 : 150

      for (let idx = particles.length - 1; idx >= 0; idx--) {
        const p = particles[idx]
        const t = now / 1000

        if (typeof p.life === "number") {
          p.life -= 0.022
          if (p.life <= 0) {
            particles.splice(idx, 1)
            continue
          }
        }

        let proximity = 0
        if (mouse.active) {
          const dx = p.x - mouse.x
          const dy = p.y - mouse.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < repulseRadius && dist > 0.01) {
            proximity = 1 - dist / repulseRadius
            const nx = dx / dist
            const ny = dy / dist
            const force = proximity * (isDark ? 0.88 : 0.68)
            const swirl = isDark ? proximity * 0.45 : 0
            p.vx += nx * force - ny * swirl
            p.vy += ny * force + nx * swirl
          }
        }

        p.vx *= 0.94
        const rises =
          p.kind === "bloodember" || p.kind === "sunmote" || p.kind === "dreadmote"
        p.vy = p.vy * 0.985 + (rises ? -0.0018 : 0.0022) * (p.layer + 1)

        const sway = Math.sin(t * p.swaySpeed + p.swayOffset) * (isDark ? 0.34 : 0.48)
        p.x += p.vx + sway + windGust
        p.y += p.vy
        p.rotation += p.rotationSpeed
        p.tumble += p.tumbleSpeed

        if (typeof p.life !== "number") {
          if (p.y > height + 40) {
            p.y = -40
            p.x = Math.random() * width
          }
          if (p.y < -60) {
            p.y = height + 40
          }
          if (p.x > width + 40) p.x = -40
          if (p.x < -40) p.x = width + 40
        }

        const lifeFade = typeof p.life === "number" ? Math.max(0, p.life) : 1
        const depthAlpha = (p.layer === 0 ? 0.38 : p.layer === 1 ? 0.68 : 0.92) * lifeFade
        const flareScale = isDark && proximity > 0 ? 1 + proximity * 0.8 : 1
        safeCtx.save()
        safeCtx.globalAlpha = depthAlpha
        safeCtx.translate(p.x, p.y)

        if (p.kind === "bloodember") {
          const r = p.size * 2.1 * flareScale
          const glow = safeCtx.createRadialGradient(0, 0, 0, 0, 0, r)
          glow.addColorStop(
            0,
            proximity > 0.2 ? "rgba(255, 210, 140, 0.98)" : "rgba(239, 68, 68, 0.92)"
          )
          glow.addColorStop(0.45, "rgba(185, 28, 28, 0.52)")
          glow.addColorStop(1, "rgba(127, 29, 29, 0)")
          safeCtx.fillStyle = glow
          safeCtx.beginPath()
          safeCtx.arc(0, 0, r, 0, Math.PI * 2)
          safeCtx.fill()
        } else if (p.kind === "dreadmote") {
          const pulse = 0.65 + 0.35 * Math.sin(t * 2.2 + p.swayOffset)
          const r = p.size * 2.0 * pulse * flareScale
          const glow = safeCtx.createRadialGradient(0, 0, 0, 0, 0, r)
          glow.addColorStop(
            0,
            proximity > 0.25 ? "rgba(220, 38, 38, 0.72)" : "rgba(153, 27, 27, 0.45)"
          )
          glow.addColorStop(0.55, "rgba(88, 28, 45, 0.22)")
          glow.addColorStop(1, "rgba(20, 10, 16, 0)")
          safeCtx.fillStyle = glow
          safeCtx.beginPath()
          safeCtx.arc(0, 0, r, 0, Math.PI * 2)
          safeCtx.fill()
        } else if (p.kind === "sunmote") {
          const pulse = 0.75 + 0.25 * Math.sin(t * 2.2 + p.swayOffset)
          const r = p.size * 2.2 * pulse
          const glow = safeCtx.createRadialGradient(0, 0, 0, 0, 0, r)
          glow.addColorStop(0, "rgba(255, 245, 200, 0.95)")
          glow.addColorStop(0.45, "rgba(228, 174, 68, 0.55)")
          glow.addColorStop(1, "rgba(228, 174, 68, 0)")
          safeCtx.fillStyle = glow
          safeCtx.beginPath()
          safeCtx.arc(0, 0, r, 0, Math.PI * 2)
          safeCtx.fill()
        } else if (p.kind === "goldleaf") {
          safeCtx.rotate(p.rotation)
          drawFoilFlake(safeCtx, p.size, p.hue, "#FFF3C4", p.tumble)
        } else {
          // Charred black ash flakes with dim blood-ember rim glint
          safeCtx.rotate(p.rotation)
          drawFoilFlake(safeCtx, p.size, p.hue, "#7f1d1d", p.tumble)
        }
        safeCtx.restore()
      }

      rafId = requestAnimationFrame(frame)
    }

    if (count > 0) {
      rafId = requestAnimationFrame(frame)
    }

    return () => {
      cancelAnimationFrame(rafId)
      modalObserver.disconnect()
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerleave", handlePointerLeave)
      window.removeEventListener("hanakage:wind", handleWindGust)
      window.removeEventListener("hanakage:sparkburst", handleSparkBurst)
      window.removeEventListener("pointerdown", handlePointerDown)
    }
  }, [theme, graphicsConfig.canvasParticles, graphicsConfig.dpr])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none"
      style={{ width: "100vw", height: "100vh" }}
    />
  )
}
