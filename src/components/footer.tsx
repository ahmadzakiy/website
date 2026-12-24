import Link from "next/link"
import { email, socialLinks } from "@/data/profile"

export default function Footer() {
  return (
    <footer className="site-footer">
      <Link className="footer-signature" href="/">
        Ahmad Zakiy<span>Design Engineer, Jakarta</span>
      </Link>
      <nav aria-label="Elsewhere" className="footer-links">
        <a href={`mailto:${email}`}>Email</a>
        {socialLinks.map(({ label, href }) => (
          <a href={href} key={label} rel="noopener noreferrer" target="_blank">
            {label}
            <span className="sr-only">Opens in a new tab</span>
          </a>
        ))}
      </nav>
      <span>© {new Date().getFullYear()}</span>
    </footer>
  )
}
