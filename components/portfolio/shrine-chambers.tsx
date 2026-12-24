"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useHanakageTheme } from "./theme-provider"
import { usePortfolioData } from "./portfolio-data-provider"
import { playZenSound } from "@/lib/sound"
import { TechIcon } from "./tech-icons"
import { SkillsSphere3D } from "./skills-sphere-3d"
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client"
import type { Project, Skill } from "@/lib/supabase/types"
import type { ShrineId } from "./shrine-chamber-modal"
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  Flame,
  Layers,
  LayoutGrid,
  Mail,
  Network,
  Orbit,
  Puzzle,
  Send,
  Sparkles,
  Wrench,
  X,
} from "lucide-react"

function GithubIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  )
}

function LinkedinIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  )
}

export interface ChamberProps {
  onWarp: (id: ShrineId) => void
}

const SHRINE_ORDER_META: Array<{
  id: ShrineId
  name: string
  kanji: string
  desc: string
  hanamiImg: string
  yureiImg: string
}> = [
  {
    id: "hero",
    name: "Sanctuary",
    kanji: "始",
    desc: "Profile Codex",
    hanamiImg: "/images/courtyard/torii-hanami.png",
    yureiImg: "/images/courtyard/torii-yurei.png",
  },
  {
    id: "about",
    name: "Reflection",
    kanji: "影",
    desc: "Story & Stats",
    hanamiImg: "/images/courtyard/chozubachi-hanami.png",
    yureiImg: "/images/courtyard/chozubachi-yurei.png",
  },
  {
    id: "experience",
    name: "Footsteps",
    kanji: "歩",
    desc: "Journey Path",
    hanamiImg: "/images/courtyard/stones-hanami.png",
    yureiImg: "/images/courtyard/stones-yurei.png",
  },
  {
    id: "projects",
    name: "Ema Gallery",
    kanji: "卷",
    desc: "Forged Works",
    hanamiImg: "/images/courtyard/ema-hanami.png",
    yureiImg: "/images/courtyard/ema-yurei.png",
  },
  {
    id: "skills",
    name: "Omikuji",
    kanji: "印",
    desc: "Arts & Tools",
    hanamiImg: "/images/courtyard/omikuji-hanami.png",
    yureiImg: "/images/courtyard/omikuji-yurei.png",
  },
  {
    id: "contact",
    name: "Prayer Altar",
    kanji: "結",
    desc: "Send Whisper",
    hanamiImg: "/images/courtyard/toro-hanami.png",
    yureiImg: "/images/courtyard/toro-yurei.png",
  },
]

const KANJI_NUMS = ["壱", "弐", "参", "四", "五", "六", "七", "八", "九", "十"]

function getPalette(isDark: boolean) {
  return isDark
    ? {
        accent: "#ef4444",
        accentText: "#f87171",
        accentSoft: "rgba(220, 38, 38, 0.16)",
        border: "rgba(220, 38, 38, 0.28)",
        borderSubtle: "rgba(255, 255, 255, 0.08)",
        surface: "rgba(18, 11, 14, 0.72)",
        surfaceElevated: "rgba(26, 15, 18, 0.84)",
        glow: "rgba(220, 38, 38, 0.32)",
        secondary: "#c8b8ff",
      }
    : {
        accent: "#b23a2e",
        accentText: "#8e2b20",
        accentSoft: "rgba(178, 58, 46, 0.1)",
        border: "rgba(178, 58, 46, 0.28)",
        borderSubtle: "rgba(58, 53, 50, 0.14)",
        surface: "rgba(253, 246, 236, 0.78)",
        surfaceElevated: "rgba(255, 251, 244, 0.92)",
        glow: "rgba(212, 163, 95, 0.28)",
        secondary: "#c8943a",
      }
}

/* ============================================================================
   1. HERO CHAMBER — Torii Sanctuary (RPG Character Codex & Quick Portals)
   ============================================================================ */
export function HeroChamber({ onWarp }: ChamberProps) {
  const { theme } = useHanakageTheme()
  const { profile, projects, skills, experiences, loading } = usePortfolioData()
  const isDark = theme === "yurei"
  const p = getPalette(isDark)

  const portals = SHRINE_ORDER_META.filter((m) => m.id !== "hero")

  return (
    <div className="max-w-5xl mx-auto w-full flex flex-col gap-6 sm:gap-8">
      {/* Main RPG Character Card */}
      <div
        className="relative rounded-3xl border p-6 sm:p-8 md:p-10 overflow-hidden backdrop-blur-md"
        style={{
          borderColor: p.border,
          background: p.surfaceElevated,
          boxShadow: isDark
            ? "0 20px 50px rgba(0,0,0,0.72), inset 0 1px 0 rgba(255,255,255,0.06)"
            : "0 20px 44px rgba(84,48,26,0.14), inset 0 1px 0 rgba(255,255,255,0.85)",
        }}
      >
        {/* Subtle decorative aura */}
        <div
          className="absolute -right-24 -top-24 w-72 h-72 rounded-full pointer-events-none blur-3xl opacity-45"
          style={{
            background: isDark
              ? "radial-gradient(circle, rgba(185,28,28,0.55) 0%, transparent 70%)"
              : "radial-gradient(circle, rgba(232,137,159,0.55) 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-10">
          {/* Emblem pedestal */}
          <div className="relative shrink-0 w-36 h-32 sm:w-44 sm:h-40 flex items-center justify-center">
            <div
              className="absolute inset-0 rounded-full border border-dashed opacity-45 hanakage-sumi-enso"
              style={{ borderColor: p.accent }}
              aria-hidden="true"
            />
            <img
              src={isDark ? "/images/courtyard/torii-yurei.png" : "/images/courtyard/torii-hanami.png"}
              alt="Torii Sanctuary Emblem"
              draggable={false}
              className="relative z-10 w-full h-full object-contain"
              style={{
                filter: isDark
                  ? "drop-shadow(0 12px 18px rgba(0,0,0,0.9)) drop-shadow(0 0 16px rgba(220,38,38,0.4))"
                  : "drop-shadow(0 10px 16px rgba(68,32,16,0.28))",
              }}
            />
          </div>

          {/* Character details */}
          <div className="flex-1 text-center md:text-left min-w-0">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-mono uppercase tracking-widest mb-3"
              style={{
                borderColor: p.border,
                background: p.accentSoft,
                color: p.accentText,
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: p.accent }} />
              <span>{isDark ? "幽霊 ・ Yūrei Domain" : "花見 ・ Hanami Sanctuary"}</span>
            </div>

            <h1
              className={`hanakage-heading text-3xl sm:text-5xl font-semibold tracking-tight ${
                isDark ? "hanakage-heading-glitch" : ""
              }`}
              style={{ color: "var(--text-primary)" }}
            >
              {loading ? "—" : profile?.name || "Hanakage"}
            </h1>
            <p className="text-sm sm:text-base font-mono mt-1.5 opacity-80" style={{ color: p.accentText }}>
              {profile?.title || "Interface Designer & Developer"}
            </p>
            <p
              className="hanakage-body-text text-sm sm:text-base mt-4 max-w-2xl leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              {!loading && (isDark ? profile?.intro_dark : profile?.intro_light)}
            </p>

            {/* RPG Stats Strip */}
            <div className="mt-5 flex flex-wrap justify-center md:justify-start gap-2.5">
              {[
                { label: "Works", val: projects.length, kanji: "卷" },
                { label: "Arts", val: skills.length, kanji: "印" },
                { label: "Steps", val: experiences.length, kanji: "歩" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono"
                  style={{
                    borderColor: p.borderSubtle,
                    background: p.surface,
                  }}
                >
                  <span className="font-serif font-bold" style={{ color: p.accentText }}>
                    {stat.kanji}
                  </span>
                  <span className="font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>
                    {stat.val}
                  </span>
                  <span className="opacity-60">{stat.label}</span>
                </div>
              ))}
            </div>

            {/* Social Links */}
            {(profile?.github_url || profile?.linkedin_url || profile?.email) && (
              <div className="mt-5 flex flex-wrap justify-center md:justify-start gap-2.5">
                {profile.github_url && (
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-transform hover:-translate-y-0.5"
                    style={{ borderColor: p.borderSubtle, color: "var(--text-primary)" }}
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    GitHub
                  </a>
                )}
                {profile.linkedin_url && (
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-transform hover:-translate-y-0.5"
                    style={{ borderColor: p.borderSubtle, color: "var(--text-primary)" }}
                  >
                    <LinkedinIcon className="w-3.5 h-3.5" />
                    LinkedIn
                  </a>
                )}
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-transform hover:-translate-y-0.5"
                    style={{ borderColor: p.borderSubtle, color: "var(--text-primary)" }}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Email
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick-Portal Grid to other 5 Shrine Chambers */}
      <div>
        <p
          className="text-[11px] font-mono uppercase tracking-widest mb-3 px-1 flex items-center gap-2 opacity-75"
          style={{ color: p.accentText }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Choose a Shrine Chamber</span>
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {portals.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onWarp(item.id)}
              className="group relative flex flex-col items-center gap-2 p-4 rounded-2xl border backdrop-blur-md transition-all duration-200 hover:-translate-y-1 cursor-pointer text-center"
              style={{
                borderColor: p.borderSubtle,
                background: p.surface,
              }}
            >
              <span
                className="absolute top-2 right-2.5 font-serif text-xs font-bold opacity-55 group-hover:opacity-100"
                style={{ color: p.accentText }}
              >
                {item.kanji}
              </span>
              <div className="w-16 h-14 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                <img
                  src={isDark ? item.yureiImg : item.hanamiImg}
                  alt={item.name}
                  draggable={false}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="text-xs font-bold tracking-wide" style={{ color: "var(--text-primary)" }}>
                  {item.name}
                </div>
                <div className="text-[10px] font-mono opacity-60 mt-0.5" style={{ color: "var(--text-muted)" }}>
                  {item.desc}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ============================================================================
   2. ABOUT CHAMBER — Chōzubachi Reflection Basin (Story, Stats & GitHub Heatmap)
   ============================================================================ */
interface Contribution {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

interface GitHubData {
  total: { lastYear: number }
  contributions: Contribution[]
}

function useCountUp(target: number, duration = 1200, active = true) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!active || target === 0) return
    let raf: number
    const startTime = performance.now()
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 4)
      setValue(Math.round(eased * target))
      if (progress < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, active])
  return value
}

export function AboutChamber() {
  const { about, loading, skills, projects, profile } = usePortfolioData()
  const { theme } = useHanakageTheme()
  const isDark = theme === "yurei"
  const p = getPalette(isDark)

  const [tab, setTab] = useState<"story" | "stats">("story")
  const [ghData, setGhData] = useState<GitHubData | null>(null)
  const [ghLoading, setGhLoading] = useState(true)

  const githubUrl = profile?.github_url || ""
  const githubUsername = githubUrl
    ? githubUrl.replace(/^https?:\/\/(www\.)?github\.com\/?/, "").replace(/\/$/, "")
    : ""

  useEffect(() => {
    if (!githubUsername) {
      setGhLoading(false)
      return
    }
    fetch(`https://github-contributions-api.jogruber.de/v4/${githubUsername}?y=last`)
      .then((r) => r.json())
      .then((d) => {
        setGhData(d)
        setGhLoading(false)
      })
      .catch(() => setGhLoading(false))
  }, [githubUsername])

  const totalContributions = ghData?.total?.lastYear ?? 0
  const hoursCount = useCountUp(Math.round(totalContributions * 1.5), 1100, tab === "stats")
  const projCount = useCountUp(projects.length || 5, 900, tab === "stats")
  const skillCount = useCountUp(skills.length || 12, 900, tab === "stats")

  const levelColors = isDark
    ? ["rgba(220,38,38,0.08)", "rgba(220,38,38,0.3)", "rgba(220,38,38,0.52)", "rgba(239,68,68,0.78)", "#ef4444"]
    : ["rgba(142,43,32,0.08)", "rgba(198,80,60,0.3)", "rgba(198,80,60,0.55)", "rgba(178,58,46,0.8)", "#8e2b20"]

  const weeks = useMemo(() => {
    const contributions = ghData?.contributions ?? []
    const out: (Contribution | null)[][] = []
    if (!contributions.length) return out
    const firstDow = new Date(contributions[0].date).getDay()
    let week: (Contribution | null)[] = Array(firstDow).fill(null)
    contributions.forEach((c) => {
      week.push(c)
      if (week.length === 7) {
        out.push(week)
        week = []
      }
    })
    if (week.length) {
      while (week.length < 7) week.push(null)
      out.push(week)
    }
    return out
  }, [ghData])

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      {/* Water Basin Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <span
              className="absolute inset-0 rounded-full border pointer-events-none"
              style={{
                borderColor: p.accent,
                animation: "hanakage-water-ripple 3.6s ease-out infinite",
              }}
              aria-hidden="true"
            />
            <img
              src={isDark ? "/images/courtyard/chozubachi-yurei.png" : "/images/courtyard/chozubachi-hanami.png"}
              alt="Chōzubachi"
              className="relative z-10 w-14 h-14 object-contain"
              draggable={false}
            />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: p.accentText }}>
              {about?.eyebrow ?? "Reflection Basin ・ 弐・影"}
            </p>
            <h2 className="hanakage-heading text-2xl sm:text-4xl font-semibold" style={{ color: "var(--text-primary)" }}>
              {about?.heading || "Two Souls, One Craft"}
            </h2>
          </div>
        </div>

        {/* Sub-chamber Switcher */}
        <div
          className="flex items-center p-1 rounded-xl border backdrop-blur-md shrink-0"
          style={{ borderColor: p.borderSubtle, background: p.surface }}
        >
          {(
            [
              { id: "story", label: "物語 Story" },
              { id: "stats", label: "数 Stats & GitHub" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id)
                playZenSound("water", isDark)
              }}
              className="px-3.5 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer"
              style={{
                background: tab === t.id ? p.accentSoft : "transparent",
                color: tab === t.id ? p.accentText : "var(--text-muted)",
                fontWeight: tab === t.id ? 700 : 400,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "story" ? (
        <div className="grid gap-4 md:grid-cols-5">
          {/* Narrative Scroll */}
          <div
            className="md:col-span-3 rounded-3xl border p-6 sm:p-7 space-y-4 backdrop-blur-md"
            style={{ borderColor: p.border, background: p.surfaceElevated }}
          >
            {!loading && (
              <>
                <p className="hanakage-body-text text-sm sm:text-base leading-relaxed" style={{ color: "var(--text-primary)" }}>
                  {about?.paragraph_1}
                </p>
                <div className="h-px opacity-20" style={{ background: p.accent }} />
                <p className="hanakage-body-text text-sm sm:text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {about?.paragraph_2}
                </p>
              </>
            )}
          </div>

          {/* Education Shrine Decree */}
          <div
            className="md:col-span-2 rounded-3xl border p-6 flex flex-col justify-between gap-4 backdrop-blur-md relative overflow-hidden"
            style={{ borderColor: p.borderSubtle, background: p.surface }}
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest mb-4" style={{ color: p.accentText }}>
                <span className="font-serif text-base">学</span> Education
              </div>
              <div
                className="w-11 h-11 rounded-xl border flex items-center justify-center font-serif text-xl font-bold mb-3"
                style={{ borderColor: p.border, background: p.accentSoft, color: p.accentText }}
              >
                大
              </div>
              <h3 className="font-bold text-base" style={{ color: "var(--text-primary)" }}>
                Universitas Pasundan
              </h3>
              <p className="text-xs font-mono mt-0.5" style={{ color: p.accentText }}>
                Informatic Engineering
              </p>
              <p className="text-xs mt-3 opacity-70 leading-relaxed" style={{ color: "var(--text-muted)" }}>
                Turning theoretical foundations into production-grade software, one commit at a time.
              </p>
            </div>
            <div className="pt-3 border-t flex items-center justify-between text-[11px] font-mono" style={{ borderColor: p.borderSubtle }}>
              <span className="opacity-60">Status</span>
              <span className="px-2.5 py-0.5 rounded-full border" style={{ borderColor: p.border, color: p.accentText, background: p.accentSoft }}>
                2022 – Present
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Stat counters */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Hours Coded", val: hoursCount, kanji: "時" },
              { label: "Projects", val: projCount, kanji: "卷" },
              { label: "Tools & Arts", val: skillCount, kanji: "印" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border p-4 sm:p-5 text-center backdrop-blur-md"
                style={{ borderColor: p.borderSubtle, background: p.surfaceElevated }}
              >
                <div className="font-serif text-lg opacity-70" style={{ color: p.accentText }}>
                  {s.kanji}
                </div>
                <div className="text-2xl sm:text-4xl font-black font-mono tabular-nums mt-1" style={{ color: p.accentText }}>
                  {s.val.toLocaleString()}+
                </div>
                <div className="text-[10px] sm:text-xs font-mono uppercase tracking-wider opacity-60 mt-1">
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* GitHub Heatmap */}
          <div
            className="rounded-3xl border p-4 sm:p-6 backdrop-blur-md overflow-hidden"
            style={{ borderColor: p.border, background: p.surfaceElevated }}
          >
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <span className="text-xs font-mono uppercase tracking-widest flex items-center gap-2" style={{ color: p.accentText }}>
                <span className="font-serif text-base">印</span> GitHub Activity
              </span>
              {ghData && (
                <span
                  className="text-[11px] font-mono px-2.5 py-0.5 rounded-full border"
                  style={{ borderColor: p.border, color: p.accentText, background: p.accentSoft }}
                >
                  {totalContributions} contributions · 12 months
                </span>
              )}
            </div>

            {ghLoading ? (
              <div className="h-24 flex items-center justify-center text-xs font-mono opacity-50 animate-pulse">
                Loading reflection data...
              </div>
            ) : ghData && weeks.length > 0 ? (
              <>
                <div className="overflow-x-auto pb-1">
                  <div className="flex gap-[3px] min-w-max">
                    {weeks.map((week, wi) => (
                      <div key={wi} className="flex flex-col gap-[3px]">
                        {week.map((day, di) => (
                          <div
                            key={di}
                            title={day ? `${day.date}: ${day.count} contributions` : ""}
                            className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] rounded-[2px] transition-transform hover:scale-125"
                            style={{ background: day ? levelColors[day.level] : "transparent" }}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
                {githubUsername && (
                  <div className="mt-3 pt-3 border-t flex items-center justify-between text-xs font-mono" style={{ borderColor: p.borderSubtle }}>
                    <span className="opacity-55">@{githubUsername}</span>
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline flex items-center gap-1"
                      style={{ color: p.accentText }}
                    >
                      View GitHub <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs font-mono opacity-50 text-center py-6">
                Could not load GitHub activity data.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/* ============================================================================
   3. EXPERIENCE CHAMBER — Stepping Stones (Interactive Footsteps Timeline)
   ============================================================================ */
export function ExperienceChamber() {
  const { experiences } = usePortfolioData()
  const { theme } = useHanakageTheme()
  const isDark = theme === "yurei"
  const p = getPalette(isDark)
  const [selectedIdx, setSelectedIdx] = useState(0)

  const current = experiences[selectedIdx]

  const selectStep = (idx: number) => {
    setSelectedIdx(idx)
    playZenSound("wood", isDark)
  }

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <img
          src={isDark ? "/images/courtyard/stones-yurei.png" : "/images/courtyard/stones-hanami.png"}
          alt="Stepping Stones"
          className="w-16 h-14 object-contain shrink-0"
          draggable={false}
        />
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: p.accentText }}>
            Path of Footsteps ・ 参・歩
          </p>
          <h2 className="hanakage-heading text-2xl sm:text-4xl font-semibold" style={{ color: "var(--text-primary)" }}>
            Where I&apos;ve Walked
          </h2>
        </div>
      </div>

      {experiences.length === 0 ? (
        <div
          className="rounded-3xl border border-dashed p-10 text-center text-sm font-mono opacity-60"
          style={{ borderColor: p.border }}
        >
          No footsteps recorded yet. Add your journey from the Admin panel.
        </div>
      ) : (
        <>
          {/* Interactive Stepping Stone Nodes */}
          <div
            className="relative rounded-3xl border px-5 py-6 backdrop-blur-md overflow-x-auto"
            style={{ borderColor: p.borderSubtle, background: p.surface }}
          >
            <div className="relative flex items-center justify-between gap-4 min-w-max mx-auto">
              {/* Connecting dashed trail */}
              <div
                className="absolute left-8 right-8 top-7 h-[2px] border-t-2 border-dashed opacity-30 pointer-events-none"
                style={{ borderColor: p.accent }}
                aria-hidden="true"
              />

              {experiences.map((exp, idx) => {
                const isActive = idx === selectedIdx
                return (
                  <button
                    key={exp.id || idx}
                    type="button"
                    onClick={() => selectStep(idx)}
                    className="relative z-10 flex flex-col items-center gap-2 px-3 group cursor-pointer"
                  >
                    <div
                      className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-serif font-bold text-lg transition-all duration-300 ${
                        isActive ? "scale-110" : "opacity-70 hover:opacity-100 hover:scale-105"
                      }`}
                      style={{
                        borderColor: isActive ? p.accent : p.borderSubtle,
                        background: isActive
                          ? isDark
                            ? "radial-gradient(circle, rgba(185,28,28,0.45) 0%, rgba(20,12,15,0.95) 100%)"
                            : "radial-gradient(circle, rgba(232,190,120,0.45) 0%, rgba(255,250,240,0.98) 100%)"
                          : p.surfaceElevated,
                        color: isActive ? p.accentText : "var(--text-muted)",
                        boxShadow: isActive ? `0 0 22px ${p.glow}` : undefined,
                      }}
                    >
                      {KANJI_NUMS[idx] || idx + 1}
                    </div>
                    <div className="text-center max-w-[120px]">
                      <div
                        className="text-[11px] font-bold truncate"
                        style={{ color: isActive ? "var(--text-primary)" : "var(--text-muted)" }}
                      >
                        {exp.organization}
                      </div>
                      <div className="text-[9px] font-mono opacity-60 truncate">
                        {exp.period}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Active Memory Stone Tablet */}
          {current && (
            <div
              key={current.id || selectedIdx}
              className="rounded-3xl border p-6 sm:p-8 backdrop-blur-md space-y-4"
              style={{
                borderColor: p.border,
                background: p.surfaceElevated,
                animation: "hanakage-chamber-enter 0.32s ease-out both",
                boxShadow: isDark
                  ? "0 18px 42px rgba(0,0,0,0.72)"
                  : "0 16px 36px rgba(84,48,26,0.12)",
              }}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest opacity-60">
                    Footstep 0{selectedIdx + 1} / 0{experiences.length}
                  </span>
                  <h3 className="hanakage-heading text-2xl sm:text-3xl font-bold mt-1" style={{ color: "var(--text-primary)" }}>
                    {current.role}
                  </h3>
                  <p className="text-sm font-mono mt-1" style={{ color: p.accentText }}>
                    {current.organization}
                  </p>
                </div>
                <span
                  className="shrink-0 self-start text-xs font-mono px-3 py-1 rounded-full border"
                  style={{ borderColor: p.border, background: p.accentSoft, color: p.accentText }}
                >
                  {current.period}
                </span>
              </div>

              <div className="h-px opacity-20" style={{ background: p.accent }} />

              <p
                className="hanakage-body-text text-sm sm:text-base leading-relaxed whitespace-pre-line"
                style={{ color: "var(--text-muted)" }}
              >
                {current.description}
              </p>

              {/* Step navigation */}
              <div className="pt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={selectedIdx === 0}
                  onClick={() => selectStep(selectedIdx - 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-mono transition-all disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  style={{ borderColor: p.borderSubtle, color: "var(--text-primary)" }}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev Stone
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === experiences.length - 1}
                  onClick={() => selectStep(selectedIdx + 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-mono transition-all disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  style={{ borderColor: p.border, background: p.accentSoft, color: p.accentText }}
                >
                  Next Stone
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

/* ============================================================================
   4. PROJECTS CHAMBER — Ema Plaque Gallery (Interactive Inspection)
   ============================================================================ */
export function ProjectsChamber() {
  const { projects } = usePortfolioData()
  const { theme } = useHanakageTheme()
  const isDark = theme === "yurei"
  const p = getPalette(isDark)

  const [selectedTag, setSelectedTag] = useState("ALL")
  const [inspected, setInspected] = useState<Project | null>(null)

  const tags = useMemo(() => {
    const uniq = Array.from(new Set(projects.map((pr) => pr.tag).filter(Boolean)))
    return ["ALL", ...uniq]
  }, [projects])

  const filtered = useMemo(() => {
    if (selectedTag === "ALL") return projects
    return projects.filter((pr) => pr.tag === selectedTag)
  }, [projects, selectedTag])

  return (
    <div className="max-w-5xl mx-auto w-full flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={isDark ? "/images/courtyard/ema-yurei.png" : "/images/courtyard/ema-hanami.png"}
            alt="Ema Plaque Gallery"
            className="w-16 h-14 object-contain shrink-0"
            draggable={false}
          />
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: p.accentText }}>
              Gallery of Ema ・ 四・卷
            </p>
            <h2 className="hanakage-heading text-2xl sm:text-4xl font-semibold" style={{ color: "var(--text-primary)" }}>
              Forged Works
            </h2>
          </div>
        </div>

        {/* Tag Filter Pills */}
        {tags.length > 2 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => {
              const active = selectedTag === tag
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSelectedTag(tag)
                    setInspected(null)
                    playZenSound("wood", isDark)
                  }}
                  className="px-3 py-1 rounded-full border text-[11px] font-mono transition-all cursor-pointer"
                  style={{
                    borderColor: active ? p.accent : p.borderSubtle,
                    background: active ? p.accentSoft : "transparent",
                    color: active ? p.accentText : "var(--text-muted)",
                    fontWeight: active ? 700 : 400,
                  }}
                >
                  {tag === "ALL" ? "All" : tag}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Inline Plaque Inspector View (when an Ema plaque is selected) */}
      {inspected ? (
        <div
          className="rounded-3xl border p-6 sm:p-8 backdrop-blur-md space-y-5 relative"
          style={{
            borderColor: p.border,
            background: p.surfaceElevated,
            animation: "hanakage-chamber-enter 0.3s ease-out both",
            boxShadow: isDark
              ? "0 20px 48px rgba(0,0,0,0.78), 0 0 24px rgba(185,28,28,0.18)"
              : "0 18px 40px rgba(84,48,26,0.16)",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setInspected(null)
              playZenSound("paper", isDark)
            }}
            className="absolute top-5 right-5 p-2 rounded-xl border text-xs cursor-pointer transition-transform hover:scale-105"
            style={{ borderColor: p.borderSubtle, color: "var(--text-muted)" }}
            aria-label="Close inspection"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-mono uppercase tracking-widest" style={{ borderColor: p.border, background: p.accentSoft, color: p.accentText }}>
            <span>巻</span>
            <span>{inspected.tag}</span>
          </div>

          <h3 className="hanakage-heading text-3xl sm:text-4xl font-bold pr-10" style={{ color: "var(--text-primary)" }}>
            {inspected.title}
          </h3>

          <p className="hanakage-body-text text-sm sm:text-base leading-relaxed max-w-3xl" style={{ color: "var(--text-muted)" }}>
            {inspected.description}
          </p>

          <div className="pt-4 border-t flex flex-wrap items-center gap-3" style={{ borderColor: p.borderSubtle }}>
            {inspected.link_url && inspected.link_url !== "#" && (
              <a
                href={inspected.link_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-mono font-bold transition-transform hover:-translate-y-0.5"
                style={{ borderColor: p.accent, background: p.accentSoft, color: p.accentText }}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Live Demo
              </a>
            )}
            {inspected.github_url && (
              <a
                href={inspected.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-mono transition-transform hover:-translate-y-0.5"
                style={{ borderColor: p.borderSubtle, color: "var(--text-primary)" }}
              >
                <GithubIcon className="w-3.5 h-3.5" />
                View Source Code
              </a>
            )}
            <button
              type="button"
              onClick={() => setInspected(null)}
              className="ml-auto text-xs font-mono opacity-70 hover:opacity-100 underline cursor-pointer"
            >
              ← Back to Ema Rack
            </button>
          </div>
        </div>
      ) : (
        /* Hanging Ema Plaque Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
          {filtered.map((project, idx) => (
            <button
              key={project.id || project.title}
              type="button"
              onClick={() => {
                setInspected(project)
                playZenSound("wood", isDark)
              }}
              className="group relative flex flex-col items-stretch text-left cursor-pointer pt-5 focus:outline-none"
              style={{
                transformOrigin: "top center",
                animation: `hanakage-ema-swing ${5.5 + (idx % 3) * 0.8}s ease-in-out ${idx * 0.4}s infinite`,
              }}
            >
              {/* Hanging Crimson Cord */}
              <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-6"
                style={{ background: p.accent }}
                aria-hidden="true"
              />
              <div
                className="relative flex-1 rounded-2xl border p-5 backdrop-blur-md transition-all duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.02] flex flex-col justify-between min-h-[175px]"
                style={{
                  borderColor: p.border,
                  background: isDark
                    ? "linear-gradient(180deg, rgba(28,17,20,0.9) 0%, rgba(15,10,12,0.92) 100%)"
                    : "linear-gradient(180deg, rgba(255,249,237,0.95) 0%, rgba(242,226,198,0.92) 100%)",
                  boxShadow: isDark
                    ? "0 14px 28px rgba(0,0,0,0.75)"
                    : "0 12px 24px rgba(84,48,26,0.14)",
                }}
              >
                {/* Cord hole ring */}
                <div
                  className="mx-auto -mt-2 mb-3 w-3 h-3 rounded-full border-2"
                  style={{ borderColor: p.accent, background: "var(--bg-base)" }}
                />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full border"
                      style={{ borderColor: p.borderSubtle, color: p.accentText, background: p.accentSoft }}
                    >
                      {project.tag}
                    </span>
                    <span className="font-serif text-xs font-bold opacity-60" style={{ color: p.accentText }}>
                      巻{KANJI_NUMS[idx] || idx + 1}
                    </span>
                  </div>
                  <h3 className="hanakage-heading text-xl font-bold leading-snug" style={{ color: "var(--text-primary)" }}>
                    {project.title}
                  </h3>
                  <p className="hanakage-body-text text-xs mt-2 line-clamp-2 opacity-75">
                    {project.description}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-dashed flex items-center justify-between text-[11px] font-mono opacity-70 group-hover:opacity-100" style={{ borderColor: p.borderSubtle, color: p.accentText }}>
                  <span>Inspect Plaque</span>
                  <span>→</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ============================================================================
   5. SKILLS CHAMBER — Omikuji Fortune Box (Draw Fortune + 3D Sphere / Grid)
   ============================================================================ */
const SKILL_FILTERS = [
  { id: "ALL", label: "All", icon: LayoutGrid },
  { id: "Programming", label: "Programming", icon: Code2 },
  { id: "Frontend", label: "Frontend", icon: Layers },
  { id: "Backend", label: "Backend", icon: Network },
  { id: "Tools", label: "Tools", icon: Wrench },
  { id: "Design", label: "Design", icon: Puzzle },
] as const

export function SkillsChamber() {
  const { skills } = usePortfolioData()
  const { theme } = useHanakageTheme()
  const isDark = theme === "yurei"
  const p = getPalette(isDark)

  const [viewMode, setViewMode] = useState<"3d" | "grid">("3d")
  const [activeFilter, setActiveFilter] = useState<string>("ALL")
  const [drawing, setDrawing] = useState(false)
  const [fortuneSkill, setFortuneSkill] = useState<Skill | null>(null)
  const [fortuneLabel, setFortuneLabel] = useState<string>("")

  const availableFilters = useMemo(() => {
    const used = new Set(skills.map((s) => s.category))
    return SKILL_FILTERS.filter((f) => f.id === "ALL" || used.has(f.id))
  }, [skills])

  const filteredSkills = useMemo(() => {
    if (activeFilter === "ALL") return skills
    return skills.filter((s) => s.category === activeFilter)
  }, [skills, activeFilter])

  const drawFortune = () => {
    if (drawing || skills.length === 0) return
    setDrawing(true)
    setFortuneSkill(null)
    playZenSound("bamboo", isDark)
    setTimeout(() => {
      const pick = skills[Math.floor(Math.random() * skills.length)]
      const fortunes = isDark
        ? ["大凶 ・ Cursed Relic", "呪 ・ Shadow Mastery", "吉 ・ Forbidden Art", "大吉 ・ Oni Blessing"]
        : ["大吉 ・ Great Blessing", "中吉 ・ Rising Fortune", "吉 ・ Spring Craft", "小吉 ・ Hidden Gem"]
      setFortuneSkill(pick)
      setFortuneLabel(fortunes[Math.floor(Math.random() * fortunes.length)])
      setDrawing(false)
      playZenSound("chime", isDark)
    }, 650)
  }

  return (
    <div className="max-w-5xl mx-auto w-full flex flex-col gap-5">
      {/* Omikuji Draw Bar */}
      <div
        className="rounded-3xl border p-4 sm:p-5 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-4"
        style={{ borderColor: p.border, background: p.surfaceElevated }}
      >
        <div className="flex items-center gap-4">
          <div
            className="w-14 h-14 shrink-0 flex items-center justify-center cursor-pointer"
            style={{
              animation: drawing ? "hanakage-omikuji-shake 0.65s ease-in-out" : undefined,
            }}
            onClick={drawFortune}
            title="Click to shake Omikuji box"
          >
            <img
              src={isDark ? "/images/courtyard/omikuji-yurei.png" : "/images/courtyard/omikuji-hanami.png"}
              alt="Omikuji Box"
              className="w-full h-full object-contain"
              draggable={false}
            />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: p.accentText }}>
              Omikuji Seal Chamber ・ 五・印
            </p>
            <h2 className="hanakage-heading text-xl sm:text-3xl font-semibold" style={{ color: "var(--text-primary)" }}>
              Skills &amp; Technologies
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {fortuneSkill && (
            <div
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border"
              style={{
                borderColor: p.accent,
                background: p.accentSoft,
                animation: "hanakage-chamber-enter 0.3s ease-out both",
              }}
            >
              <TechIcon name={fortuneSkill.name} size={20} className="w-5 h-5" />
              <div>
                <div className="text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                  {fortuneSkill.name}
                </div>
                <div className="text-[9px] font-mono" style={{ color: p.accentText }}>
                  {fortuneLabel}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={drawFortune}
            disabled={drawing || skills.length === 0}
            className="px-4 py-2 rounded-xl border text-xs font-mono font-bold transition-transform hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50"
            style={{ borderColor: p.accent, background: p.accentSoft, color: p.accentText }}
          >
            {drawing ? "Shaking..." : "籤 Draw Skill Fortune"}
          </button>

          {/* 3D / Grid toggle */}
          <div
            className="flex items-center p-1 rounded-xl border"
            style={{ borderColor: p.borderSubtle, background: p.surface }}
          >
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono cursor-pointer"
              style={{
                background: viewMode === "3d" ? p.accentSoft : "transparent",
                color: viewMode === "3d" ? p.accentText : "var(--text-muted)",
              }}
            >
              <Orbit size={12} /> 3D
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono cursor-pointer"
              style={{
                background: viewMode === "grid" ? p.accentSoft : "transparent",
                color: viewMode === "grid" ? p.accentText : "var(--text-muted)",
              }}
            >
              <LayoutGrid size={12} /> Grid
            </button>
          </div>
        </div>
      </div>

      {/* Category filters */}
      {availableFilters.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {availableFilters.map((f) => {
            const active = activeFilter === f.id
            const Icon = f.icon
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setActiveFilter(f.id)
                  playZenSound("bamboo", isDark)
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono transition-all cursor-pointer"
                style={{
                  borderColor: active ? p.accent : p.borderSubtle,
                  background: active ? p.accentSoft : "transparent",
                  color: active ? p.accentText : "var(--text-muted)",
                  fontWeight: active ? 600 : 400,
                }}
              >
                <Icon size={12} />
                {f.label}
              </button>
            )
          })}
        </div>
      )}

      {/* Content */}
      <div
        className="rounded-3xl border p-4 sm:p-6 backdrop-blur-md"
        style={{ borderColor: p.borderSubtle, background: p.surface }}
      >
        {filteredSkills.length === 0 ? (
          <div className="py-12 text-center text-sm font-mono opacity-60">
            No skills found in this seal category.
          </div>
        ) : viewMode === "3d" ? (
          <SkillsSphere3D skills={filteredSkills} isDark={isDark} />
        ) : (
          <div
            className="grid gap-3"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))" }}
          >
            {filteredSkills.map((skill) => (
              <div
                key={skill.id || skill.name}
                className="flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl border transition-transform hover:-translate-y-0.5"
                style={{ borderColor: p.borderSubtle, background: p.surfaceElevated }}
              >
                <div
                  className="w-10 h-10 flex items-center justify-center rounded-xl"
                  style={{ background: p.accentSoft }}
                >
                  <TechIcon name={skill.name} size={22} className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono text-center font-medium" style={{ color: "var(--text-primary)" }}>
                  {skill.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ============================================================================
   6. CONTACT CHAMBER — Kasuga Tōrō Prayer Altar (Offerings to the Lantern)
   ============================================================================ */
export function ContactChamber() {
  const { theme } = useHanakageTheme()
  const isDark = theme === "yurei"
  const p = getPalette(isDark)

  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [ascending, setAscending] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const formRef = useRef<HTMLFormElement>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setErrorMsg("")

    const formData = new FormData(e.currentTarget)
    const name = String(formData.get("name") || "").trim()
    const email = String(formData.get("email") || "").trim()
    const message = String(formData.get("message") || "").trim()

    const finishSuccess = () => {
      playZenSound("flame", isDark)
      playZenSound("chime", isDark)
      setAscending(true)
      setTimeout(() => {
        setAscending(false)
        setSubmitting(false)
        setSubmitted(true)
      }, 750)
    }

    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient()
        const { error } = await supabase.from("messages").insert([{ name, email, message }])
        if (error) throw error
        finishSuccess()
      } catch (err) {
        console.error("Failed to send message:", err)
        setErrorMsg("Failed to offer your message. Please try again.")
        setSubmitting(false)
      }
    } else {
      setTimeout(finishSuccess, 400)
    }
  }

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col md:flex-row items-center gap-6 md:gap-10">
      {/* Left: Glowing 3D Kasuga Tōrō Lantern Altar */}
      <div className="flex flex-col items-center text-center md:w-2/5 shrink-0 gap-3">
        <div className="relative w-40 h-44 sm:w-48 sm:h-52 flex items-center justify-center">
          <div
            className="absolute inset-4 rounded-full blur-2xl pointer-events-none"
            style={{
              background: isDark
                ? "radial-gradient(circle, rgba(220,38,38,0.42) 0%, transparent 72%)"
                : "radial-gradient(circle, rgba(255,195,95,0.45) 0%, transparent 72%)",
              animation: "hanakage-blood-pulse 4.5s ease-in-out infinite",
            }}
            aria-hidden="true"
          />
          <img
            src={isDark ? "/images/courtyard/toro-yurei.png" : "/images/courtyard/toro-hanami.png"}
            alt="Kasuga Tōrō Prayer Altar"
            draggable={false}
            className="relative z-10 w-full h-full object-contain"
            style={{
              filter: isDark
                ? "drop-shadow(0 16px 24px rgba(0,0,0,0.9)) drop-shadow(0 0 18px rgba(220,38,38,0.38))"
                : "drop-shadow(0 14px 20px rgba(84,48,26,0.28))",
            }}
          />
        </div>
        <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: p.accentText }}>
          Prayer Altar ・ 六・結
        </p>
        <h2 className="hanakage-heading text-2xl sm:text-3xl font-semibold" style={{ color: "var(--text-primary)" }}>
          {isDark ? "Whisper into the Flame" : "Offer a Message"}
        </h2>
        <p className="hanakage-body-text text-xs sm:text-sm opacity-75 max-w-xs">
          {isDark
            ? "Write your message upon the dark vow slip. It will be cast into the lantern embers."
            : "Inscribe your note upon the prayer slip and let it drift gently toward the sanctuary."}
        </p>
      </div>

      {/* Right: Prayer Slip Form */}
      <div
        className="w-full md:flex-1 rounded-3xl border p-6 sm:p-8 backdrop-blur-md"
        style={{
          borderColor: p.border,
          background: p.surfaceElevated,
          animation: ascending ? "hanakage-prayer-ascend 0.75s ease-in forwards" : undefined,
          boxShadow: isDark
            ? "0 20px 50px rgba(0,0,0,0.75)"
            : "0 18px 40px rgba(84,48,26,0.14)",
        }}
      >
        {submitted ? (
          <div className="py-10 text-center space-y-4" role="status">
            <div
              className="mx-auto w-14 h-14 rounded-2xl border-2 flex items-center justify-center font-serif text-2xl font-bold"
              style={{ borderColor: p.accent, background: p.accentSoft, color: p.accentText }}
            >
              結
            </div>
            <h3 className="hanakage-heading text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
              {isDark ? "Vow Accepted in Ash" : "Message Received"}
            </h3>
            <p className="hanakage-body-text text-sm opacity-75 max-w-xs mx-auto">
              {isDark
                ? "Your whisper has dissolved into the crimson flame. I will answer."
                : "Your prayer slip has reached the shrine lantern. Thank you!"}
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false)
                playZenSound("paper", isDark)
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-mono cursor-pointer transition-transform hover:scale-105"
              style={{ borderColor: p.border, background: p.accentSoft, color: p.accentText }}
            >
              Write Another Slip
            </button>
          </div>
        ) : (
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <p className="text-xs font-mono text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="chamber-name" className="text-xs font-mono uppercase tracking-wider opacity-75">
                  Name
                </label>
                <input
                  id="chamber-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Your name"
                  className="rounded-xl border px-3.5 py-2.5 text-sm outline-none bg-transparent transition-colors focus:border-current"
                  style={{ borderColor: p.borderSubtle, color: "var(--text-primary)" }}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="chamber-email" className="text-xs font-mono uppercase tracking-wider opacity-75">
                  Email
                </label>
                <input
                  id="chamber-email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="rounded-xl border px-3.5 py-2.5 text-sm outline-none bg-transparent transition-colors focus:border-current"
                  style={{ borderColor: p.borderSubtle, color: "var(--text-primary)" }}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="chamber-message" className="text-xs font-mono uppercase tracking-wider opacity-75">
                Message
              </label>
              <textarea
                id="chamber-message"
                name="message"
                rows={4}
                required
                placeholder={isDark ? "Leave your whisper..." : "Share your idea or greeting..."}
                className="rounded-xl border px-3.5 py-2.5 text-sm outline-none bg-transparent resize-none transition-colors focus:border-current"
                style={{ borderColor: p.borderSubtle, color: "var(--text-primary)" }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border text-xs font-mono font-bold uppercase tracking-wider transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
              style={{ borderColor: p.accent, background: p.accentSoft, color: p.accentText }}
            >
              {isDark ? <Flame className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
              <span>{submitting ? "Offering..." : isDark ? "Cast Into Flame" : "Send Prayer Slip"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
