"use client"

import { GoogleAnalytics, sendGAEvent } from "@next/third-parties/google"
import { useEffect, useState } from "react"
import { cvPath, siteUrl } from "@/data/profile"

const GA_ID = "G-5V3LG1KDX0"
const liveHost = new URL(siteUrl).hostname

// These two names are key events in Google Analytics. Rename them there too.
function trackClick(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest("a") : null
  const href = link?.getAttribute("href")

  if (href === cvPath) {
    sendGAEvent("event", "view_cv", {})
  } else if (href?.startsWith("mailto:")) {
    sendGAEvent("event", "email_click", {})
  }
}

// Checks the address and not NODE_ENV, because a local preview is a production build too.
export function Analytics() {
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    if (window.location.hostname !== liveHost) {
      return
    }
    setIsLive(true)
    document.addEventListener("click", trackClick)
    return () => document.removeEventListener("click", trackClick)
  }, [])

  return isLive ? <GoogleAnalytics gaId={GA_ID} /> : null
}
