"use client"

import { useEffect, useRef, useState } from "react"
import { AppearanceChoices } from "./appearance-menu"
import { AuroraBackground } from "./ui/aurora-background"

/** The real Home hero in a frame, next to the choices from the appearance menu. */
export default function HeroPreview() {
  const root = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [seen, setSeen] = useState(false)

  // Drawing the scenes costs time, so it only happens while the visitor is here.
  useEffect(() => {
    if (!root.current) {
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
      if (entry.isIntersecting) {
        setSeen(true)
      }
    })
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="hero-preview" ref={root}>
      <div className="hero-preview-frame">
        {seen ? (
          <AuroraBackground>
            <p>
              Text on open sky,
              <br />
              <span>the scene below it.</span>
            </p>
          </AuroraBackground>
        ) : null}
      </div>
      <div className="appearance-choices">
        <AppearanceChoices visible={visible} />
      </div>
    </div>
  )
}
