import { useEffect, useState } from "react"
import { type Appearance, isDark } from "@/components/theme-provider"
import { startHeroScene } from "@/components/ui/hero-scene"

// Twice the size of a tile. Smaller, and the dither dots hide the dunes.
const WIDTH = 336
const HEIGHT = 208

function drawScene({ style, texture, color }: Appearance, dark: boolean) {
  const parent = document.createElement("div")
  const content = document.createElement("div")
  parent.style.cssText = `position:fixed;left:-9999px;top:0;width:${WIDTH}px;height:${HEIGHT}px`
  parent.append(content)
  document.body.append(parent)
  const stop = startHeroScene(parent, { style, texture, color, dark, content, still: true })
  const picture = parent.querySelector("canvas")?.toDataURL()
  stop?.()
  parent.remove()
  return picture
}

// One still frame of the real hero, drawn with the same shader.
export function useScenePicture({ theme, style, texture, color }: Appearance, enabled: boolean) {
  const [picture, setPicture] = useState<string>()

  useEffect(() => {
    if (!enabled) {
      return
    }
    setPicture(drawScene({ theme, style, texture, color }, isDark(theme)))
  }, [theme, style, texture, color, enabled])

  return picture
}
