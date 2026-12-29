"use client"

import { type ComponentProps, type ReactNode, useLayoutEffect, useRef } from "react"
import { isDark, useTheme } from "@/components/theme-provider"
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

  // Before paint, or the page shows one frame without the scene.
  // Without WebGL 2 this leaves the gradient image in place.
  useLayoutEffect(() => {
    if (!(ready && root.current && gradient.current && content.current)) {
      return
    }
    const element = root.current
    // The page changes color at once, and so do keyboard users' scenes. Only a clicked
    // style or texture fades, so remove the scene that is still on its way out.
    const nextPage = `${color} ${theme}`
    if (page.current !== nextPage || document.activeElement?.matches(":focus-visible")) {
      gradient.current.replaceChildren()
    }
    page.current = nextPage
    // Set first: it moves the text up, and the scene measures the room below it.
    element.dataset.scene = style
    const stop = startHeroScene(gradient.current, {
      style,
      color,
      texture,
      dark: isDark(theme),
      content: content.current,
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    })
    if (!stop) {
      element.removeAttribute("data-scene")
      return
    }
    return () => {
      element.removeAttribute("data-scene")
      stop(FADE_MS)
    }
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
