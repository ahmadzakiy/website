import { ArrowUpRight, Mail } from "lucide-react"
import type { Metadata } from "next"
import { email, socialLinks } from "@/data/profile"

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Ahmad Zakiy, a Design Engineer based in Jakarta, Indonesia.",
  alternates: { canonical: "/contact", types: { "text/markdown": "/contact.md" } },
}

export default function ContactPage() {
  return (
    <main className="contact-page interior-page page-width" id="main-content">
      <header className="page-intro">
        <p className="eyebrow">Contact</p>
        <h1>
          Let’s make
          <br />
          <span>something click.</span>
        </h1>
        <p>For design systems, agent-ready interfaces, or just a cup of coffee.</p>
      </header>
      <a className="contact-email" href={`mailto:${email}`}>
        <span className="contact-mail-icon">
          <Mail aria-hidden="true" size={24} strokeWidth={1.5} />
        </span>
        <span>
          <span className="eyebrow">Drop me a line</span>
          <strong>{email}</strong>
        </span>
        <ArrowUpRight aria-hidden="true" size={24} />
      </a>
      <div className="contact-aside">
        <p>
          Based in Jakarta, Indonesia.
          <br />
          Usually somewhere between Figma and a code editor.
        </p>
        <ul className="social-links link-list">
          {socialLinks.map(({ label, href }) => (
            <li key={label}>
              <a className="text-link" href={href} rel="noopener noreferrer" target="_blank">
                {label} <ArrowUpRight aria-hidden="true" size={17} />
                <span className="sr-only">Opens in a new tab</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
