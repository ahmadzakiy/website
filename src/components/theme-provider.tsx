"use client"

import { createContext, useContext, useEffect, useLayoutEffect, useState } from "react"

// In the order the appearance menu shows them.
export const themes = ["system", "light", "dark"] as const
export const colors = ["mono", "spice", "sea"] as const
export const textures = ["glass", "grain", "dither"] as const
export const styles = ["dune", "galaxy", "ocean"] as const

export type Theme = (typeof themes)[number]
export type Color = (typeof colors)[number]
export type Texture = (typeof textures)[number]
export type Style = (typeof styles)[number]

// Mode and color cover the whole site. Texture and style only draw the Home hero.
export type Appearance = {
  theme: Theme
  color: Color
  texture: Texture
  style: Style
}

type ThemeProviderState = Appearance & {
  // False until the saved choices are read. Before that, the values are the defaults.
  ready: boolean
  setAppearance: (change: Partial<Appearance>) => void
}

const STORAGE_KEYS = {
  theme: "website-theme",
  color: "website-color",
  texture: "website-texture",
  style: "website-style",
} as const

// What a first-time visitor sees.
const defaults: Appearance = { theme: "system", color: "mono", texture: "grain", style: "galaxy" }

const ThemeProviderContext = createContext<ThemeProviderState>({
  ...defaults,
  ready: false,
  setAppearance: () => null,
})

// Only call this in the browser.
export const isDark = (theme: Theme) =>
  theme === "dark" ||
  (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // The browser blocks storage. The choice lasts until the page is closed.
  }
}

function readStored<Value extends string>(key: string, allowed: readonly Value[], fallback: Value) {
  try {
    const stored = localStorage.getItem(key)
    return allowed.find((value) => value === stored) ?? fallback
  } catch {
    // The browser blocks storage. The site still works, with the defaults.
    return fallback
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [appearance, setAppearance] = useState(defaults)
  const [mounted, setMounted] = useState(false)
  const { theme, color } = appearance

  useEffect(() => {
    setMounted(true)
    setAppearance({
      theme: readStored(STORAGE_KEYS.theme, themes, defaults.theme),
      color: readStored(STORAGE_KEYS.color, colors, defaults.color),
      texture: readStored(STORAGE_KEYS.texture, textures, defaults.texture),
      style: readStored(STORAGE_KEYS.style, styles, defaults.style),
    })
  }, [])

  // Before paint, or the page shows one frame in the wrong colors.
  useLayoutEffect(() => {
    if (!mounted) {
      return
    }

    const root = window.document.documentElement
    root.dataset.color = color
    root.classList.remove("light", "dark")

    root.classList.add(isDark(theme) ? "dark" : "light")
  }, [theme, color, mounted])

  const value = {
    ...appearance,
    ready: mounted,
    setAppearance: (change: Partial<Appearance>) => {
      for (const key of Object.keys(change) as (keyof Appearance)[]) {
        store(STORAGE_KEYS[key], change[key] ?? defaults[key])
      }
      setAppearance((current) => ({ ...current, ...change }))
    },
  }

  // Don't render children until mounted to prevent hydration mismatch
  return (
    <ThemeProviderContext.Provider value={value}>
      <div style={{ visibility: mounted ? "visible" : "hidden" }}>{children}</div>
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeProviderContext)
