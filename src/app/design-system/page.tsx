import { ArrowDown, ArrowUpRight } from "lucide-react"
import type { Metadata } from "next"
import Image from "next/image"
import { DarkModeToggle } from "@/components/dark-mode-toggle"
import JakartaClock from "@/components/jakarta-clock"
import ProjectShowcase from "@/components/project-showcase"
import { Reveal, RevealGroup } from "@/components/reveal"
import { projects } from "@/data/projects"

export const metadata: Metadata = {
  title: "Design System — Zakiy’s Website",
  description: "The tokens, type, and components behind Zakiy’s Website — rendered live.",
}

const portfolioTokens = [
  { name: "--page", light: "#fbfbfd", dark: "#101113" },
  { name: "--ink", light: "#1d1d1f", dark: "#f5f5f7" },
  { name: "--muted", light: "#6e6e73", dark: "#a3a3aa" },
  { name: "--surface", light: "#f0f0f3", dark: "#1e1f23" },
  { name: "--card", light: "#ffffff", dark: "#25262a" },
  { name: "--line", light: "#dedee3", dark: "#36373d" },
  { name: "--blue", light: "#0069d4", dark: "#78b7ff" },
  { name: "--glass", light: "rgb(251 251 253 / 82%)", dark: "rgb(30 31 35 / 88%)" },
] as const

const typeScale = [
  {
    label: "Display / hero H1",
    spec: "clamp(2.75rem, 1rem + 5.5vw, 6rem) · 650 · −0.065em",
    sample: "Building interfaces.",
    style: {
      fontSize: "clamp(2.75rem, 1rem + 5.5vw, 6rem)",
      fontWeight: 650,
      letterSpacing: "-0.065em",
      lineHeight: 1.04,
    },
  },
  {
    label: "Interior H1",
    spec: "clamp(2rem, 1rem + 3vw, 3.5rem) · 650 · −0.04em",
    sample: "Interior page heading",
    style: {
      fontSize: "clamp(2rem, 1rem + 3vw, 3.5rem)",
      fontWeight: 650,
      letterSpacing: "-0.04em",
      lineHeight: 1.1,
    },
  },
  {
    label: "Section H2",
    spec: "clamp(1.5rem, 1rem + 1.2vw, 2rem) · 600 · −0.04em",
    sample: "Systems, agents, and experiments.",
    style: {
      fontSize: "clamp(1.5rem, 1rem + 1.2vw, 2rem)",
      fontWeight: 600,
      letterSpacing: "-0.04em",
    },
  },
  {
    label: "Body / description",
    spec: "1rem–1.0625rem · 1.5–1.7 line-height · muted",
    sample: "Body copy in muted ink at a comfortable measure.",
    style: { fontSize: "1.0625rem", lineHeight: 1.7, color: "var(--muted)" },
  },
  {
    label: "Eyebrow",
    spec: "0.75rem · 500 · +0.015em · muted",
    sample: "WHAT I’M BUILDING",
    style: {
      fontSize: "0.75rem",
      fontWeight: 500,
      letterSpacing: "0.015em",
      color: "var(--muted)",
    },
  },
] as const

export default function DesignSystemPage() {
  return (
    <main className="ds-page page-width" id="main-content">
      <RevealGroup className="ds-intro">
        <Reveal as="p" className="eyebrow">
          Design system
        </Reveal>
        <Reveal as="h1" className="ds-title">
          Tokens, type <span>&amp; components</span>
        </Reveal>
        <Reveal as="p" className="ds-lead">
          The site’s real tokens and parts, rendered live. Swatches and previews follow your active
          theme.
        </Reveal>
      </RevealGroup>

      <section aria-labelledby="ds-color-title" className="ds-section">
        <Reveal as="h2" id="ds-color-title">
          Color
        </Reveal>
        <div className="ds-grid">
          {portfolioTokens.map((token) => (
            <div className="ds-swatch" key={token.name}>
              <div
                aria-hidden="true"
                className="ds-swatch-color"
                style={{ background: `var(${token.name})` }}
              />
              <div className="ds-swatch-meta">
                <code className="ds-token">{token.name}</code>
                <span>Light {token.light}</span>
                <span>Dark {token.dark}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="ds-type-title" className="ds-section">
        <Reveal as="h2" id="ds-type-title">
          Type
        </Reveal>
        <div className="ds-type-list">
          {typeScale.map((row) => (
            <div className="ds-type-row" key={row.label}>
              <p className="ds-type-spec">
                {row.label} — {row.spec}
              </p>
              <p style={row.style}>{row.sample}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="ds-components-title" className="ds-section">
        <Reveal as="h2" id="ds-components-title">
          Components
        </Reveal>

        <h3 className="ds-subhead">Actions</h3>
        <div className="ds-preview">
          <a className="button button-primary" href="#ds-components-title">
            Explore my work <ArrowDown aria-hidden="true" size={16} />
          </a>
          <a className="text-link" href="#ds-components-title">
            Get in touch <ArrowUpRight aria-hidden="true" size={16} />
          </a>
          <span className="site-navigation">
            <a aria-current="page" href="#ds-components-title">
              Work
            </a>
            <a href="#ds-components-title">Notes</a>
          </span>
          <DarkModeToggle />
        </div>

        <h3 className="ds-subhead">Identity</h3>
        <div className="ds-preview">
          <div className="hero-identity">
            <Image
              alt=""
              className="hero-avatar"
              height={30}
              src="/zakiy.png"
              unoptimized
              width={30}
            />
            <span>
              Ahmad Zakiy <span className="identity-separator">/</span> Design Engineer
            </span>
          </div>
          <span className="ds-clock">
            Jakarta <JakartaClock />
          </span>
        </div>

        <h3 className="ds-subhead">Work cards</h3>
        <ProjectShowcase items={[projects[0], projects[1]]} />
      </section>
    </main>
  )
}
