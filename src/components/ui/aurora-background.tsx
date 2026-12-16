"use client"

import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import sceneData from "./aurora-scene.json" with { type: "json" }

type AuroraBackgroundProps = Omit<ComponentProps<"div">, "children" | "ref"> & {
  children: ReactNode
}

type UnicornScene = {
  destroy: () => void
}

type UnicornStudioApi = {
  addScene: (options: {
    element: HTMLElement
    filePath: string
    dpi: number
    scale: number
    fps: number
  }) => Promise<UnicornScene>
}

type UnicornWindow = Window & {
  UnicornStudio?: UnicornStudioApi
}

type SceneLayer = {
  layerType?: string
  src?: string
}

type GradientScene = {
  layers: SceneLayer[]
}

const GRADIENT_SCENE_ID = "aurora-gradient-scene"
const STUDIO_BASE_URL =
  "https://assets.21st.dev/42nd/studio/863188238c0ed3cbf29c473c9fc36ea884b37c87f700bf944405b36af425557b/assets"
const GRADIENT_IMAGE_URLS = {
  dark: "/images/hero-gradient-dark.jpg",
  light: "/images/hero-gradient-light.jpg",
}
const UNICORN_SCRIPT_URL = `${STUDIO_BASE_URL}/unicornStudio.umd.js`

export function AuroraBackground({ children, className, ...props }: AuroraBackgroundProps) {
  const root = useRef<HTMLDivElement>(null)
  const gradient = useRef<HTMLDivElement>(null)
  const [dark, setDark] = useState(
    () => typeof document !== "undefined" && document.documentElement.classList.contains("dark"),
  )

  useEffect(() => {
    const updateTheme = () => setDark(document.documentElement.classList.contains("dark"))
    updateTheme()
    const observer = new MutationObserver(updateTheme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const element = gradient.current
    if (!element) {
      return
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return
    }

    const lifecycle: { cancelled: boolean; scene?: UnicornScene; script?: HTMLScriptElement } = {
      cancelled: false,
    }

    const data = structuredClone(sceneData) as unknown as GradientScene
    const imageLayer = data.layers.find((layer) => layer.layerType === "image")
    if (imageLayer) {
      imageLayer.src = dark ? GRADIENT_IMAGE_URLS.dark : GRADIENT_IMAGE_URLS.light
    }

    const json = document.createElement("script")
    json.type = "application/json"
    json.id = GRADIENT_SCENE_ID
    json.textContent = JSON.stringify(data)
    document.body.appendChild(json)

    const startScene = () => {
      const studio = (window as UnicornWindow).UnicornStudio
      if (lifecycle.cancelled || !studio) {
        return
      }
      studio
        .addScene({ element, filePath: GRADIENT_SCENE_ID, dpi: 1.25, scale: 1, fps: 45 })
        .then((created) => {
          lifecycle.scene = created
          if (lifecycle.cancelled) {
            created.destroy()
          }
        })
        .catch(() => {
          // Keep the static gradient fallback visible if the scene fails to load.
        })
    }

    if ((window as UnicornWindow).UnicornStudio) {
      startScene()
    } else {
      lifecycle.script = document.createElement("script")
      lifecycle.script.src = UNICORN_SCRIPT_URL
      lifecycle.script.onload = startScene
      document.body.appendChild(lifecycle.script)
    }

    return () => {
      lifecycle.cancelled = true
      lifecycle.scene?.destroy()
      lifecycle.script?.remove()
      json.remove()
    }
  }, [dark])

  return (
    <div {...props} className={cn("aurora-background", className)} ref={root}>
      <div aria-hidden="true" className="aurora-background__visual">
        <div className="aurora-background__gradient" ref={gradient} />
      </div>
      <div className="aurora-background__content">{children}</div>
    </div>
  )
}
