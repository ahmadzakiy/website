"use client"

import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import Footer from "./footer"
import Navbar from "./navbar"

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  if (pathname?.startsWith("/instantly")) {
    return <>{children}</>
  }

  return (
    <div className="portfolio">
      <Navbar />
      <div className="site-content">{children}</div>
      <Footer showInvite={pathname !== "/contact"} />
    </div>
  )
}
