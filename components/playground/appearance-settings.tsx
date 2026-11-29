"use client"

import { Moon, Sun } from "lucide-react"
import { useAppTheme } from "@/components/theme/ThemeProvider"

export function AppearanceSettings() {
  const { theme, setTheme } = useAppTheme()

  return (
    <div className="pg-appearance-options" role="group" aria-label="Color theme">
      <button type="button" aria-pressed={theme === "light"} onClick={() => setTheme("light")}>
        <Sun size={19} aria-hidden="true" /> Light
      </button>
      <button type="button" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>
        <Moon size={19} aria-hidden="true" /> Dark
      </button>
    </div>
  )
}
