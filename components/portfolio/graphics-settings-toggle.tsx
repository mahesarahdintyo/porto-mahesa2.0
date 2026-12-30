"use client"

import React, { useEffect, useRef, useState } from "react"
import { SlidersHorizontal, Check, Monitor, Zap, Sparkles, Cpu } from "lucide-react"
import { useGraphicsSettings, type GraphicsPreset } from "./graphics-provider"
import { useHanakageTheme } from "./theme-provider"
import { playZenSound } from "@/lib/sound"

const OPTIONS: Array<{
  id: GraphicsPreset
  label: string
  sub: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  { id: "auto", label: "Auto", sub: "Detect device", icon: Cpu },
  { id: "low", label: "Low (Lite)", sub: "2.5D fast mode", icon: Zap },
  { id: "medium", label: "Medium", sub: "Balanced 3D", icon: Monitor },
  { id: "high", label: "High", sub: "Full 3D + shadows", icon: Sparkles },
]

export function GraphicsSettingsToggle({ compact = false }: { compact?: boolean }) {
  const { preset, setPreset, config, autoTier } = useGraphicsSettings()
  const { theme } = useHanakageTheme()
  const isDark = theme === "yurei"
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEsc)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEsc)
    }
  }, [open])

  const accent = isDark ? "#ef4444" : "#b23a2e"
  const accentText = isDark ? "#f87171" : "#8e2b20"
  const accentSoft = isDark ? "rgba(220,38,38,0.16)" : "rgba(178,58,46,0.1)"
  const borderCol = isDark ? "rgba(220,38,38,0.28)" : "var(--border-color)"

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o)
          playZenSound("wood", isDark)
        }}
        className={`flex items-center gap-1.5 rounded-full border backdrop-blur-md transition-transform duration-200 hover:scale-105 active:scale-95 shadow-sm cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? "px-3 py-2 text-[10px]" : "p-2 sm:p-2.5 text-xs"
        }`}
        style={{
          borderColor: open ? accent : borderCol,
          background: isDark ? "rgba(21, 16, 18, 0.8)" : "rgba(251, 245, 234, 0.85)",
          color: open ? accentText : "var(--text-primary)",
        }}
        aria-label="Graphics Quality Settings"
        title={`Graphics: ${config.label}`}
      >
        <SlidersHorizontal className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        {compact && (
          <span className="hidden md:inline font-mono uppercase tracking-wider font-bold whitespace-nowrap">
            {preset === "auto" ? `AUTO·${autoTier === "medium" ? "MED" : autoTier.toUpperCase()}` : config.tier === "medium" ? "MED" : config.tier.toUpperCase()}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-64 rounded-2xl border p-3 backdrop-blur-xl shadow-2xl z-[60]"
          style={{
            borderColor: borderCol,
            background: isDark ? "rgba(14, 9, 12, 0.96)" : "rgba(253, 246, 236, 0.96)",
            boxShadow: isDark
              ? "0 18px 40px rgba(0,0,0,0.85)"
              : "0 14px 32px rgba(84,48,26,0.18)",
          }}
        >
          <div className="flex items-center justify-between px-1 pb-2 mb-2 border-b" style={{ borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(58,53,50,0.12)" }}>
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest" style={{ color: accentText }}>
              Graphics Quality
            </span>
            <span className="text-[10px] font-mono opacity-60 uppercase">
              Active: {config.tier}
            </span>
          </div>

          <div className="space-y-1">
            {OPTIONS.map((opt) => {
              const Icon = opt.icon
              const active = preset === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPreset(opt.id)
                    playZenSound("chime", isDark)
                    setOpen(false)
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer"
                  style={{
                    borderColor: active ? accent : "transparent",
                    background: active ? accentSoft : "transparent",
                    color: "var(--text-primary)",
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-bold leading-tight">
                        {opt.label}
                        {opt.id === "auto" && (
                          <span className="ml-1.5 text-[9px] font-normal opacity-60 uppercase">
                            ({autoTier})
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] opacity-60 truncate">{opt.sub}</div>
                    </div>
                  </div>
                  {active && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: accentText }} />}
                </button>
              )
            })}
          </div>

          <p className="mt-2.5 px-1 text-[10px] leading-snug opacity-60">
            {config.description}
          </p>
        </div>
      )}
    </div>
  )
}
