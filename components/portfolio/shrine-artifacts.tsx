"use client"

import React from "react"
import { useHanakageTheme } from "./theme-provider"

interface ArtifactProps {
  isHovered?: boolean
  className?: string
}

interface SculptedArtifactConfig {
  hanamiSrc: string
  yureiSrc: string
  alt: string
  sizeClass: string
  hasAura?: boolean
  isLantern?: boolean
}

function Sculpted3DArtifact({
  isHovered = false,
  className = "",
  config,
  children,
}: ArtifactProps & { config: SculptedArtifactConfig; children?: React.ReactNode }) {
  const { theme } = useHanakageTheme()
  const isDark = theme === "yurei"
  const src = isDark ? config.yureiSrc : config.hanamiSrc

  const baseShadow = isDark
    ? "brightness(0.76) contrast(1.1) drop-shadow(0 16px 20px rgba(0, 0, 0, 0.92)) drop-shadow(0 0 10px rgba(153, 27, 27, 0.25))"
    : "drop-shadow(0 12px 16px rgba(62, 32, 18, 0.28))"

  const hoverShadow = isDark
    ? "brightness(1.06) contrast(1.08) drop-shadow(0 20px 26px rgba(0, 0, 0, 0.95)) drop-shadow(0 0 24px rgba(220, 38, 38, 0.52))"
    : config.isLantern
      ? "drop-shadow(0 18px 22px rgba(62, 32, 18, 0.34)) drop-shadow(0 0 22px rgba(255, 195, 95, 0.55))"
      : "drop-shadow(0 18px 22px rgba(62, 32, 18, 0.34)) drop-shadow(0 0 20px rgba(232, 137, 159, 0.42))"

  return (
    <div
      className={`relative flex items-center justify-center group cursor-pointer transition-transform duration-500 ${
        isHovered ? "scale-105" : ""
      } ${config.sizeClass} ${className}`}
      style={{
        perspective: "800px",
      }}
    >
      {/* Optional ambient aura behind centerpiece / lantern */}
      {config.hasAura && (
        <div
          className={`absolute inset-2 rounded-full pointer-events-none transition-all duration-500 blur-lg ${
            isHovered ? "opacity-95 scale-110" : "opacity-55 scale-95"
          }`}
          style={{
            background: isDark
              ? "radial-gradient(circle, rgba(185,28,28,0.42) 0%, rgba(122,111,163,0.16) 45%, transparent 72%)"
              : config.isLantern
                ? "radial-gradient(circle, rgba(255,195,95,0.36) 0%, transparent 70%)"
                : "radial-gradient(circle, rgba(232,137,159,0.35) 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />
      )}

      <div
        className="relative z-10 w-full h-full flex items-center justify-center transition-all duration-300"
        style={{
          filter: isHovered ? hoverShadow : baseShadow,
          transform: isHovered ? "translateZ(12px)" : "translateZ(0px)",
        }}
      >
        <img
          src={src}
          alt={config.alt}
          draggable={false}
          className="w-full h-full object-contain select-none pointer-events-none"
        />
        {children}
      </div>
    </div>
  )
}

/** 1. Gerbang Torii Suci (Beranda / 序章) */
export function ToriiGateArtifact({ isHovered = false, className = "" }: ArtifactProps) {
  const { theme } = useHanakageTheme()
  const isDark = theme === "yurei"

  return (
    <Sculpted3DArtifact
      isHovered={isHovered}
      className={className}
      config={{
        hanamiSrc: "/images/courtyard/torii-hanami.png",
        yureiSrc: "/images/courtyard/torii-yurei.png",
        alt: "Torii Shrine Gate 3D Artifact",
        sizeClass: "w-36 xs:w-44 sm:w-52 md:w-60 aspect-[720/605]",
        hasAura: true,
      }}
    >
      {/* Subtle carved Kanji "始" centered inside the Gakuzuka plaque */}
      <span
        className="absolute top-[22.5%] left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif font-bold text-[10px] sm:text-xs md:text-[13px] leading-none pointer-events-none select-none"
        style={{
          color: isDark ? "#c8b8ff" : "#f6d79b",
          textShadow: isDark
            ? "0 0 8px rgba(200,184,255,0.75)"
            : "0 1px 2px rgba(40,18,8,0.85)",
          opacity: 0.92,
        }}
      >
        始
      </span>
    </Sculpted3DArtifact>
  )
}

/** 2. Papan Kayu Ema & Ranting Sakura (Karya / 卷) */
export function EmaWallArtifact({ isHovered = false, className = "" }: ArtifactProps) {
  return (
    <Sculpted3DArtifact
      isHovered={isHovered}
      className={className}
      config={{
        hanamiSrc: "/images/courtyard/ema-hanami.png",
        yureiSrc: "/images/courtyard/ema-yurei.png",
        alt: "Ema Votive Plaque 3D Artifact",
        sizeClass: "w-24 h-24 xs:w-32 xs:h-28 sm:w-44 sm:h-40 md:w-52 md:h-44",
      }}
    />
  )
}

/** 3. Bejana Air Batu Chōzubachi & Gayung Bambu (Tentang / 影) */
export function ChozubachiArtifact({ isHovered = false, className = "" }: ArtifactProps) {
  return (
    <Sculpted3DArtifact
      isHovered={isHovered}
      className={className}
      config={{
        hanamiSrc: "/images/courtyard/chozubachi-hanami.png",
        yureiSrc: "/images/courtyard/chozubachi-yurei.png",
        alt: "Chōzubachi Stone Water Basin 3D Artifact",
        sizeClass: "w-24 h-24 xs:w-32 xs:h-28 sm:w-44 sm:h-40 md:w-52 md:h-44",
      }}
    />
  )
}

/** 4. Kotak Ramalan Omikuji & Segel Talisman (Keahlian / 印) */
export function OmikujiArtifact({ isHovered = false, className = "" }: ArtifactProps) {
  return (
    <Sculpted3DArtifact
      isHovered={isHovered}
      className={className}
      config={{
        hanamiSrc: "/images/courtyard/omikuji-hanami.png",
        yureiSrc: "/images/courtyard/omikuji-yurei.png",
        alt: "Omikuji Fortune Box 3D Artifact",
        sizeClass: "w-24 h-24 xs:w-32 xs:h-28 sm:w-44 sm:h-40 md:w-52 md:h-44",
      }}
    />
  )
}

/** 5. Lentera Batu Kuno Kasuga Tōrō (Kontak / 結) */
export function ToroLanternArtifact({ isHovered = false, className = "" }: ArtifactProps) {
  return (
    <Sculpted3DArtifact
      isHovered={isHovered}
      className={className}
      config={{
        hanamiSrc: "/images/courtyard/toro-hanami.png",
        yureiSrc: "/images/courtyard/toro-yurei.png",
        alt: "Kasuga Tōrō Stone Lantern 3D Artifact",
        sizeClass: "w-24 h-24 xs:w-32 xs:h-28 sm:w-44 sm:h-40 md:w-52 md:h-44",
        hasAura: true,
        isLantern: true,
      }}
    />
  )
}

/** 6. Batu Pijakan Taman Zen & Jejak Perjalanan (Experience / 歩) */
export function SteppingStonesArtifact({ isHovered = false, className = "" }: ArtifactProps) {
  return (
    <Sculpted3DArtifact
      isHovered={isHovered}
      className={className}
      config={{
        hanamiSrc: "/images/courtyard/stones-hanami.png",
        yureiSrc: "/images/courtyard/stones-yurei.png",
        alt: "Zen Stepping Stones 3D Artifact",
        sizeClass: "w-24 h-24 xs:w-32 xs:h-28 sm:w-44 sm:h-40 md:w-52 md:h-44",
      }}
    />
  )
}
