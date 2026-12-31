import { ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef } from "react"
import JakartaClock from "@/components/jakarta-clock"
import { email, socialLinks } from "@/data/profile"

const links = [
  { label: "Email", href: `mailto:${email}` },
  ...socialLinks,
  { label: "For agents", href: "/llms-full.txt" },
]

// The HTML holds the year of the last build, which can be over. React keeps that text while
// it hydrates, so the effect writes the year of today.
function CurrentYear() {
  const root = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (root.current) {
      root.current.textContent = String(new Date().getFullYear())
    }
  }, [])
  return (
    <span ref={root} suppressHydrationWarning>
      {new Date().getFullYear()}
    </span>
  )
}

export default function Footer({ showInvite }: { showInvite: boolean }) {
  return (
    <footer className="site-footer">
      {showInvite ? (
        <div className="footer-invite">
          <h2>Have something in mind?</h2>
          <p>A design system, an agent workflow, or just a good conversation.</p>
          <a className="button button-primary" href={`mailto:${email}`}>
            Let’s talk <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </div>
      ) : null}
      <div className="footer-bar">
        <Link className="footer-signature" href="/">
          Ahmad Zakiy<span>Design Engineer</span>
        </Link>
        <nav aria-label="Footer" className="footer-links link-list">
          {links.map(({ label, href }) => (
            <a href={href} key={label} rel="noopener noreferrer" target="_blank">
              {label}
              <span className="sr-only">Opens in a new tab</span>
            </a>
          ))}
        </nav>
        <p className="footer-place">
          <JakartaClock />© <CurrentYear />
        </p>
      </div>
    </footer>
  )
}
