"use client"

import React, { createContext, useContext, useEffect, useMemo, useState } from "react"

export type GraphicsPreset = "auto" | "low" | "medium" | "high"
export type ResolvedTier = "low" | "medium" | "high"

export interface GraphicsConfig {
  tier: ResolvedTier
  dpr: number
  shadows: boolean
  useWebGL: boolean
  antialias: boolean
  particleCount: number
  canvasParticles: number
  enableFog: boolean
  enableBloomGlow: boolean
  label: string
  description: string
}

interface GraphicsContextValue {
  preset: GraphicsPreset
  setPreset: (preset: GraphicsPreset) => void
  config: GraphicsConfig
  autoTier: ResolvedTier
}

const STORAGE_KEY = "hanakage-graphics"

const TIER_CONFIGS: Record<ResolvedTier, GraphicsConfig> = {
  low: {
    tier: "low",
    dpr: 1,
    shadows: false,
    useWebGL: false,
    antialias: false,
    particleCount: 16,
    canvasParticles: 22,
    enableFog: false,
    enableBloomGlow: false,
    label: "Low (Lite)",
    description: "2.5D fallback without WebGL — smoothest for older laptops & battery saver.",
  },
  medium: {
    tier: "medium",
    dpr: 1.5,
    shadows: false,
    useWebGL: true,
    antialias: true,
    particleCount: 65,
    canvasParticles: 46,
    enableFog: true,
    enableBloomGlow: true,
    label: "Medium",
    description: "Balanced real-time 3D WebGL stage with fog & dynamic lights.",
  },
  high: {
    tier: "high",
    dpr: 2,
    shadows: true,
    useWebGL: true,
    antialias: true,
    particleCount: 140,
    canvasParticles: 74,
    enableFog: true,
    enableBloomGlow: true,
    label: "High (Ultra)",
    description: "Full 3D WebGL with crisp shadows, high DPR & rich particle atmosphere.",
  },
}

function detectAutoTier(): ResolvedTier {
  if (typeof window === "undefined") return "medium"
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return "low"

  const nav = navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency ?? 4
  const memory = nav.deviceMemory ?? 4
  const isSmall = window.innerWidth < 768

  if (cores <= 2 || memory <= 2) return "low"
  if (cores <= 4 || memory <= 4 || isSmall) return "medium"
  return "high"
}

const GraphicsContext = createContext<GraphicsContextValue>({
  preset: "auto",
  setPreset: () => {},
  config: TIER_CONFIGS.medium,
  autoTier: "medium",
})

export function useGraphicsSettings() {
  return useContext(GraphicsContext)
}

export function GraphicsProvider({ children }: { children: React.ReactNode }) {
  const [preset, setPresetState] = useState<GraphicsPreset>("auto")
  const [autoTier, setAutoTier] = useState<ResolvedTier>("medium")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setAutoTier(detectAutoTier())
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY) as GraphicsPreset | null
      if (stored === "auto" || stored === "low" || stored === "medium" || stored === "high") {
        setPresetState(stored)
      }
    } catch {}
    setMounted(true)
  }, [])

  const setPreset = (next: GraphicsPreset) => {
    setPresetState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {}
  }

  const config = useMemo(() => {
    const resolved = preset === "auto" ? autoTier : preset
    return TIER_CONFIGS[resolved]
  }, [preset, autoTier])

  useEffect(() => {
    if (!mounted) return
    document.documentElement.setAttribute("data-hanakage-graphics", config.tier)
  }, [config.tier, mounted])

  return (
    <GraphicsContext.Provider value={{ preset, setPreset, config, autoTier }}>
      {children}
    </GraphicsContext.Provider>
  )
}
