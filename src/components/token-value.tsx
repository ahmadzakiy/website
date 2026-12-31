"use client"

import { useSyncExternalStore } from "react"

// The mode and the color live on <html>, see src/lib/appearance.ts. The type sizes depend
// on the width of the window.
function onTokenChange(callback: () => void) {
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, { attributeFilter: ["class", "data-color"] })
  window.addEventListener("resize", callback)
  return () => {
    observer.disconnect()
    window.removeEventListener("resize", callback)
  }
}

function readToken(name: string) {
  const page = document.querySelector(".portfolio")
  return page ? getComputedStyle(page).getPropertyValue(name).trim() : ""
}

/** The value a CSS variable has right now, in the visitor's mode, color and window. */
export default function TokenValue({ name }: { name: string }) {
  return useSyncExternalStore(
    onTokenChange,
    () => readToken(name),
    () => "",
  )
}
