"use client"

import { createContext, useContext, useEffect, useLayoutEffect, useState } from "react"
import {
  type Appearance,
  colors,
  defaults,
  isDark,
  STORAGE_KEYS,
  styles,
  textures,
  themes,
} from "@/lib/appearance"

type ThemeProviderState = Appearance & {
  // False until the saved choices are read. Before that, the values are the defaults.
  ready: boolean
  setAppearance: (change: Partial<Appearance>) => void
}

const ThemeProviderContext = createContext<ThemeProviderState>({
  ...defaults,
  ready: false,
  setAppearance: () => null,
})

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

  return <ThemeProviderContext.Provider value={value}>{children}</ThemeProviderContext.Provider>
}

export const useTheme = () => useContext(ThemeProviderContext)
