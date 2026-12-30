"use client"

import { type ComponentProps, type ReactNode, useLayoutEffect, useRef } from "react"
import { useTheme } from "@/components/theme-provider"
import { isDark } from "@/lib/appearance"
import { cn } from "@/lib/utils"
import { startHeroScene } from "./hero-scene"

const FADE_MS = 200

type AuroraBackgroundProps = Omit<ComponentProps<"div">, "children" | "ref"> & {
  children: ReactNode
}

export function AuroraBackground({ children, className, ...props }: AuroraBackgroundProps) {
  const { style, texture, color, theme, ready } = useTheme()
  const root = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const gradient = useRef<HTMLDivElement>(null)
  const page = useRef("")
  const shownStyle = useRef("")

  // Before paint, or the page shows one frame without the scene.
  useLayoutEffect(() => {
    if (!(ready && root.current && gradient.current && content.current)) {
      return
    }
    const element = root.current
    // The page changes color at once, and so do keyboard users' scenes. Only a clicked
    // style or texture fades, so remove the scene that is still on its way out.
    const nextPage = `${color} ${theme}`
    const newPage = page.current !== nextPage
    const keyboard = document.activeElement?.matches(":focus-visible")
    if (newPage || keyboard) {
      gradient.current.replaceChildren()
    }
    // The first scene, and a scene that brings its own color, have no old one to fade from.
    if (newPage && shownStyle.current !== style && !keyboard) {
      gradient.current.animate({ opacity: [0, 1] }, { duration: FADE_MS, easing: "ease" })
    }
    page.current = nextPage
    shownStyle.current = style
    const stop = startHeroScene(gradient.current, {
      style,
      color,
      texture,
      dark: isDark(theme),
      content: content.current,
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    })
    // Loads the still picture. Visitors with a scene never download it.
    element.toggleAttribute("data-still", !stop)
    return stop && (() => stop(FADE_MS))
  }, [style, texture, color, theme, ready])

  return (
    <div {...props} className={cn("aurora-background", className)} ref={root}>
      <div aria-hidden="true" className="aurora-background__visual">
        <div className="aurora-background__gradient" ref={gradient} />
      </div>
      <div className="aurora-background__content" ref={content}>
        {children}
      </div>
    </div>
  )
}
