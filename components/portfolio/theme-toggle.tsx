"use client"

import { useHanakageTheme } from "./theme-provider"

export function ThemeToggle({ inline = false }: { inline?: boolean }) {
  const { theme, toggleTheme } = useHanakageTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={
        inline
          ? "hanakage-andon relative shrink-0 !w-9 !h-9 sm:!w-10 sm:!h-10"
          : "hanakage-andon fixed top-5 right-5 z-50"
      }
      aria-label={theme === "hanami" ? "Beralih ke Yūrei Mode (gelap)" : "Beralih ke Hanami Mode (terang)"}
      aria-pressed={theme === "yurei"}
    >
      <span className="hanakage-andon-light" />
      <span className="sr-only">{theme === "hanami" ? "Mode saat ini: Hanami" : "Mode saat ini: Yūrei"}</span>
    </button>
  )
}
