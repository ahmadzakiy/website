"use client"

import { Menu, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react"
import { DarkModeToggle } from "./dark-mode-toggle"

const navigation = [
  { href: "/work", label: "Work" },
  { href: "/skills", label: "Skills" },
  { href: "/notes", label: "Notes" },
  { href: "/agents", label: "Agents" },
  { href: "/contact", label: "Contact" },
]

const AURORA_CENTER = 0.5
const AURORA_X_RANGE = 220
const AURORA_Y_RANGE = 72

export default function Navbar() {
  const pathname = usePathname()
  const onHome = pathname === "/"
  const [menuOpen, setMenuOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)

  const handleAuroraMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!onHome || event.pointerType === "touch") {
      return
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return
    }
    const element = event.currentTarget
    const rect = element.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) {
      return
    }
    const x = (event.clientX - rect.left) / rect.width - AURORA_CENTER
    const y = (event.clientY - rect.top) / rect.height - AURORA_CENTER
    element.style.setProperty("--nav-aurora-x", `${(x * AURORA_X_RANGE).toFixed(1)}px`)
    element.style.setProperty("--nav-aurora-y", `${(y * AURORA_Y_RANGE).toFixed(1)}px`)
  }

  const handleAuroraLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.removeProperty("--nav-aurora-x")
    event.currentTarget.style.removeProperty("--nav-aurora-y")
  }

  useEffect(() => {
    if (!menuOpen) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) {
        setMenuOpen(false)
      }
    }

    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onPointerDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onPointerDown)
    }
  }, [menuOpen])

  return (
    <header className="site-header" data-home={onHome ? "" : undefined} ref={header}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div
        className="site-header-inner"
        onPointerLeave={handleAuroraLeave}
        onPointerMove={handleAuroraMove}
      >
        <Link
          aria-label="Zakiy’s Website, home"
          className="site-brand"
          href="/"
          onClick={() => setMenuOpen(false)}
        >
          <span className="site-brand-name">Zakiy’s Website</span>
        </Link>
        <nav aria-label="Main navigation" className="site-navigation">
          <button
            aria-controls="site-navigation-links"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            className="site-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            ref={menuButton}
            type="button"
          >
            {menuOpen ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
          </button>
          <div
            className="site-navigation-links"
            data-open={menuOpen || undefined}
            id="site-navigation-links"
          >
            {navigation.map((item) => (
              <Link
                aria-current={
                  pathname === item.href || pathname.startsWith(`${item.href}/`)
                    ? "page"
                    : undefined
                }
                href={item.href}
                key={item.href}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
        <DarkModeToggle />
      </div>
    </header>
  )
}
