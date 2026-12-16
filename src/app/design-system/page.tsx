import { ArrowDown, ArrowRight, ArrowUpRight, Menu } from "lucide-react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { DarkModeToggle } from "@/components/dark-mode-toggle"
import JakartaClock from "@/components/jakarta-clock"
import ProjectShowcase from "@/components/project-showcase"
import { Reveal, RevealGroup } from "@/components/reveal"
import { AuroraBackground } from "@/components/ui/aurora-background"
import { projects } from "@/data/projects"

export const metadata: Metadata = {
  title: "Design System — Zakiy’s Website",
  description:
    "Tokens, components, and interaction patterns used across Zakiy’s Website, with live previews.",
}

const portfolioTokens = [
  { name: "--page", light: "#fbfbfd", dark: "#101113", usage: "Page background" },
  { name: "--ink", light: "#1d1d1f", dark: "#f5f5f7", usage: "Primary text, button fill" },
  { name: "--muted", light: "#6e6e73", dark: "#a3a3aa", usage: "Secondary text, nav links" },
  { name: "--surface", light: "#f0f0f3", dark: "#1e1f23", usage: "Raised fills, active nav pill" },
  { name: "--card", light: "#ffffff", dark: "#25262a", usage: "Card surface" },
  { name: "--line", light: "#dedee3", dark: "#36373d", usage: "Borders, dividers" },
  { name: "--blue", light: "#0069d4", dark: "#78b7ff", usage: "Accent, focus outline" },
  {
    name: "--glass",
    light: "rgb(251 251 253 / 82%)",
    dark: "rgb(30 31 35 / 88%)",
    usage: "Translucent surface token",
  },
] as const

const semanticTokens = [
  ["--color-background", "#f1f1f1", "#232323"],
  ["--color-foreground", "#22242c", "#ecedee"],
  ["--color-primary", "#8df0cc", "#3bbd8d"],
  ["--color-card / --color-popover", "#ffffff", "#1a1d21"],
  ["--color-secondary / --color-muted / --color-accent", "#f8f9fa", "#2a2d31"],
  ["--color-muted-foreground", "#6c757d", "#9ca3af"],
  ["--color-destructive", "#dc3545", "#ef4444"],
  ["--color-border / --color-input", "#dee2e6", "white 10% / 15%"],
  ["--color-ring", "#adb5bd", "#6b7280"],
  ["--radius", "0.625rem", "0.625rem"],
  ["--radius-sm / md / lg / xl", "−4px / −2px / ±0 / +4px around --radius", "same"],
] as const

const typeScale = [
  {
    label: "Display / hero H1",
    spec: "clamp(2.75rem, 1rem + 5.5vw, 6rem) · 650 · −0.065em · 1.04",
    sample: "Designing systems.",
    style: {
      fontSize: "clamp(2.75rem, 1rem + 5.5vw, 6rem)",
      fontWeight: 650,
      letterSpacing: "-0.065em",
      lineHeight: 1.04,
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
    label: "Interior H1",
    spec: "clamp(2rem, 1rem + 3vw, 3.5rem)",
    sample: "Interior page heading",
    style: {
      fontSize: "clamp(2rem, 1rem + 3vw, 3.5rem)",
      fontWeight: 650,
      letterSpacing: "-0.04em",
    },
  },
  {
    label: "Body / description",
    spec: "1rem–1.0625rem · 1.5–1.7 line-height · muted",
    sample: "Body copy in muted ink at comfortable measure.",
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
  {
    label: "UI small / meta",
    spec: "0.8125rem nav & buttons · 0.75rem captions",
    sample: "Design systems · Developer tooling",
    style: { fontSize: "0.8125rem", color: "var(--muted)" },
  },
] as const

const motionRows = [
  ["--ease-out", "cubic-bezier(0.23, 1, 0.32, 1)", "All UI entrances, presses, reveals"],
  ["Navbar entrance", "220ms ease-out, translateY(−8px) + fade", "On page load (parent header)"],
  ["Navbar settle", "Scroll-driven 0–320px, translateY(−4px)", "Synced with hero morph range"],
  [
    "Navbar gradient handoff",
    "Scroll-driven 90svh–120svh opacity",
    "Solid layer fades in as hero exits",
  ],
  [
    "Hero morph",
    "Scroll-driven clip-path inset, 0–320px linear",
    "Full-bleed square → rounded panel at navbar width",
  ],
  [
    "Mobile menu open",
    "200ms ease-out, scale(0.98) from toggle origin",
    "Transitions retarget mid-flight; visibility-delayed exit",
  ],
  [
    "Scroll-scrubbed reveals",
    "y 28px → 0, opacity 0 → 1 tied to scroll progress",
    "Motion useScroll/useTransform per element",
  ],
  ["Press feedback", "scale(0.97), 100–160ms ease-out", "Menu toggle, theme toggle, buttons"],
  [
    "Theme toggle transition",
    "transform 100ms ease-out",
    "Icon swap handled by ThemeProvider state",
  ],
] as const

const componentRows = [
  [
    "SiteShell",
    "components/site-shell.tsx",
    "Client shell: .portfolio wrapper, navbar, footer; bypassed on /instantly",
  ],
  ["Navbar", "components/navbar.tsx", "Fixed pill header: brand, links, mobile menu, theme toggle"],
  [
    "DarkModeToggle",
    "components/dark-mode-toggle.tsx",
    "Light/dark/system cycle button (live below)",
  ],
  [
    "ThemeProvider",
    "components/theme-provider.tsx",
    "Context + localStorage “website-theme”; .dark class tokens",
  ],
  ["Footer", "components/footer.tsx", "Signature link, tagline, © year"],
  [
    "AuroraBackground",
    "components/ui/aurora-background.tsx",
    "UnicornStudio WebGL hero (live below); monochrome baked assets",
  ],
  [
    "Reveal / RevealGroup",
    "components/reveal.tsx",
    "Scroll-scrubbed fade/rise primitives (Motion useScroll)",
  ],
  [
    "ProjectShowcase",
    "components/project-showcase.tsx",
    "Work-card grid from data/projects.ts (live below)",
  ],
  [
    "WorkThumbnail",
    "components/work-thumbnail.tsx",
    "Next Image, lazy, sizes hint, abstract fallback on error",
  ],
  [
    "JakartaClock",
    "components/jakarta-clock.tsx",
    "Live Asia/Jakarta time; scramble placeholder while loading",
  ],
  [
    "ScrambleText (FullScramble)",
    "components/scramble-text.tsx",
    "Character-scramble effect; used by JakartaClock",
  ],
  [
    "ScrambleLink",
    "components/scramble-link.tsx",
    "Scramble-on-hover link; available, no current page usage",
  ],
  [
    "SectionSkeleton",
    "components/section-skeleton.tsx",
    "Loading placeholder; available, no current page usage",
  ],
  [
    "ErrorBoundary",
    "components/error-boundary.tsx",
    "React error boundary with fallback; available, no current page usage",
  ],
] as const

function SpecTable({ caption, rows }: { caption: string; rows: readonly (readonly string[])[] }) {
  return (
    <table className="ds-table">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map(([name, value, note]) => (
          <tr key={name}>
            <td>
              <code className="ds-code">{name}</code>
            </td>
            <td>{value}</td>
            <td>{note}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function DesignSystemPage() {
  return (
    <main className="ds-page page-width" id="main-content">
      <RevealGroup className="ds-intro">
        <Reveal as="p" className="eyebrow">
          Design system
        </Reveal>
        <Reveal as="h1" className="ds-title" id="design-system-title">
          Tokens, components <span>&amp; patterns</span>
        </Reveal>
        <Reveal as="p" className="ds-lead">
          Everything on this page is pulled from the production code — CSS custom properties in{" "}
          <code className="ds-code">globals.css</code> /{" "}
          <code className="ds-code">portfolio.css</code>, the components in{" "}
          <code className="ds-code">src/components</code>, and the interaction patterns they
          compose. Swatches and previews follow your active theme.
        </Reveal>
      </RevealGroup>

      <section aria-labelledby="ds-color-title" className="ds-section">
        <RevealGroup>
          <Reveal as="h2" id="ds-color-title">
            Color tokens
          </Reveal>
          <Reveal as="p" className="ds-lead">
            Portfolio tokens live on <code className="ds-code">.portfolio</code> and flip under{" "}
            <code className="ds-code">.dark</code>. Hero gradients are monochrome by rule:
            pearl-silver in light mode, charcoal-silver in dark.
          </Reveal>
        </RevealGroup>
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
                <span>
                  Light <code className="ds-code">{token.light}</code>
                </span>
                <span>
                  Dark <code className="ds-code">{token.dark}</code>
                </span>
                <span className="ds-values">{token.usage}</span>
              </div>
            </div>
          ))}
        </div>
        <SpecTable
          caption="Semantic Tailwind tokens from globals.css"
          rows={semanticTokens.map(([name, light, dark]) => [
            name,
            `${light} / ${dark}`,
            "globals.css @theme",
          ])}
        />
      </section>

      <section aria-labelledby="ds-type-title" className="ds-section">
        <RevealGroup>
          <Reveal as="h2" id="ds-type-title">
            Typography
          </Reveal>
          <Reveal as="p" className="ds-lead">
            Layout fonts via `next/font`: Plus Jakarta Sans (
            <code className="ds-code">--font-sans</code>), Instrument Serif (
            <code className="ds-code">--font-serif</code>), Geist Mono (
            <code className="ds-code">--font-mono</code>
            ). Portfolio surfaces render in the system stack declared on{" "}
            <code className="ds-code">.portfolio</code>.
          </Reveal>
        </RevealGroup>
        <div className="ds-type-list">
          {typeScale.map((row) => (
            <RevealGroup className="ds-type-row" key={row.label}>
              <Reveal as="p" className="ds-type-spec">
                {row.label} — {row.spec}
              </Reveal>
              <Reveal as="p" style={row.style}>
                {row.sample}
              </Reveal>
            </RevealGroup>
          ))}
        </div>
      </section>

      <section aria-labelledby="ds-layout-title" className="ds-section">
        <RevealGroup>
          <Reveal as="h2" id="ds-layout-title">
            Spacing, radius &amp; breakpoints
          </Reveal>
        </RevealGroup>
        <SpecTable
          caption="Layout tokens and breakpoints"
          rows={[
            [
              "--page-width",
              "min(70rem, 100% − 5rem); mobile 100% − 2.5rem",
              "Centered content column",
            ],
            [
              "--radius (global)",
              "0.625rem · sm −4px · md −2px · lg ±0 · xl +4px",
              "Tailwind @theme",
            ],
            [
              "Radius: pills",
              "2rem (buttons, nav links) · 50% (icon toggles)",
              "Portfolio components",
            ],
            [
              "Radius: surfaces",
              "Navbar 1.375rem (mobile 1.25rem) · hero panel 1.5rem (mobile 1.25rem) · panels 1–1.25rem",
              "portfolio.css",
            ],
            [
              "Breakpoint 640px",
              "Mobile layout: single-column grids, smaller hero type/padding",
              "@media (max-width: 640px)",
            ],
            [
              "Breakpoint 900px",
              "Project grid collapses 2 → 1 column",
              "@media (max-width: 900px)",
            ],
            [
              "Container 40rem",
              "Header switches to hamburger + dropdown panel",
              "@container site-header",
            ],
            [
              "Container 26rem",
              "Work-card internal container sizing",
              "@container (max-width: 26rem)",
            ],
            [
              "Capability gates",
              "(hover: hover) and (pointer: fine) for hover motion",
              "Touch-safe hovers",
            ],
          ]}
        />
      </section>

      <section aria-labelledby="ds-motion-title" className="ds-section">
        <RevealGroup>
          <Reveal as="h2" id="ds-motion-title">
            Motion tokens &amp; patterns
          </Reveal>
          <Reveal as="p" className="ds-lead">
            One easing token drives UI motion; scroll-linked effects use scroll timelines or Motion
            `useScroll` — no keyframed teleports, no smooth-scroll hijack (native scrolling only).
          </Reveal>
        </RevealGroup>
        <SpecTable
          caption="Motion tokens and patterns"
          rows={motionRows.map(([a, b, c]) => [a, b, c])}
        />
        <div className="ds-preview ds-preview-block">
          <p className="ds-values">
            Live: scroll-scrubbed reveal (this block animated as it entered)
          </p>
          <RevealGroup className="ds-demo-lines">
            <Reveal as="p">First line rises and fades in with your scroll…</Reveal>
            <Reveal as="p">…second line follows 8–16px behind it…</Reveal>
            <Reveal as="p">…and scrolling back up reverses both.</Reveal>
          </RevealGroup>
        </div>
      </section>

      <section aria-labelledby="ds-components-title" className="ds-section">
        <RevealGroup>
          <Reveal as="h2" id="ds-components-title">
            Components — live previews
          </Reveal>
        </RevealGroup>

        <h3 className="ds-subhead">Buttons, links &amp; toggles</h3>
        <div className="ds-preview">
          <a className="button button-primary" href="#components">
            Explore my work <ArrowDown aria-hidden="true" size={16} />
          </a>
          <a className="text-link" href="#components">
            Get in touch <ArrowUpRight aria-hidden="true" size={16} />
          </a>
          <span className="site-navigation">
            <a aria-current="page" href="#components">
              Work (active)
            </a>
            <a href="#components">Notes</a>
          </span>
          <DarkModeToggle />
          <button
            aria-label="Menu preview"
            className="site-menu-toggle ds-menu-preview"
            type="button"
          >
            <Menu aria-hidden="true" size={20} />
          </button>
          <span className="ds-values">
            Primary = ink fill; active nav = surface pill + weight, never underline. Toggles
            press-scale to 0.97.
          </span>
        </div>

        <h3 className="ds-subhead">Identity pill &amp; clock</h3>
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

        <h3 className="ds-subhead">Section heading pattern</h3>
        <div className="ds-preview ds-preview-block">
          <RevealGroup className="section-heading">
            <RevealGroup>
              <Reveal as="p" className="eyebrow">
                What I’m building
              </Reveal>
              <Reveal as="h2">Systems, agents, and experiments.</Reveal>
            </RevealGroup>
            <Reveal>
              <Link className="text-link" href="#components">
                All work <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </Reveal>
          </RevealGroup>
        </div>

        <h3 className="ds-subhead">Hero background (AuroraBackground)</h3>
        <AuroraBackground className="ds-aurora">
          <p className="eyebrow" style={{ color: "var(--muted)" }}>
            Live UnicornStudio canvas
          </p>
          <p className="ds-aurora-title">Monochrome gradient, cursor-reactive</p>
        </AuroraBackground>

        <h3 className="ds-subhead">Work cards (ProjectShowcase)</h3>
        <ProjectShowcase items={[projects[0], projects[1]]} />
        <p className="ds-values">
          Pattern: square abstract thumbnail beside title + category, no UI mockups or text in
          artwork; hover fades thumbnail to 0.9, title never underlines.
        </p>
      </section>

      <section aria-labelledby="ds-components-inventory-title" className="ds-section">
        <RevealGroup>
          <Reveal as="h2" id="ds-components-inventory-title">
            Component inventory
          </Reveal>
        </RevealGroup>
        <SpecTable
          caption="Component inventory"
          rows={componentRows.map(([a, b, c]) => [a, b, c])}
        />
      </section>

      <section aria-labelledby="ds-patterns-title" className="ds-section">
        <RevealGroup>
          <Reveal as="h2" id="ds-patterns-title">
            Patterns
          </Reveal>
        </RevealGroup>
        <ul className="ds-list">
          <li>
            <strong>Shell &amp; navigation:</strong> fixed pill navbar (brand, links, theme toggle)
            inside the <code className="ds-code">.portfolio</code> wrapper with skip-link; mobile
            switches at the 40rem container query to a hamburger opening an origin-scaled panel.{" "}
            <code className="ds-code">/instantly</code> bypasses the shell entirely.
          </li>
          <li>
            <strong>Hero system:</strong> full-viewport (`100svh`) monochrome WebGL gradient,
            centered content; scroll morphs the panel from full-bleed square to a rounded panel
            exactly navbar-width (0–320px clip-path), bottom mask blend dissolves it into the page,
            and the solid navbar layer fades in as the hero exits (90svh–120svh) — the background
            hands off instead of vanishing.
          </li>
          <li>
            <strong>Scroll reveals:</strong> Motion `useScroll` scrub per element (opacity + 28px
            rise tied to scroll position, reversible); reduced motion drops the rise to
            opacity-only.
          </li>
          <li>
            <strong>Interior pages:</strong> eyebrow + large heading with muted second line,
            generous top padding under the fixed header, `page-width` column (notes, projects,
            links).
          </li>
          <li>
            <strong>Work listings:</strong> square abstract thumbnails beside title/category; hover
            = thumbnail opacity only (no underline); press feedback via `:active` scale on
            interactive rows.
          </li>
          <li>
            <strong>Theming:</strong> `ThemeProvider` persists `light | dark | system` in
            localStorage; `.dark` class swaps every token above. Hero assets ship pre-baked per
            theme.
          </li>
          <li>
            <strong>Accessibility system:</strong> ≥44px touch targets, 3px `--blue` focus-visible
            outline (5px offset), `aria-current` pill (never underline), sr-only helpers, and
            reduced-motion / reduced-transparency / forced-colors media blocks in `portfolio.css`.
          </li>
          <li>
            <strong>Native scrolling:</strong> no Lenis or scroll hijack (enforced by `pnpm
            check:design`); anchor glides use CSS `scroll-behavior: smooth` gated by
            `prefers-reduced-motion: no-preference`, with `scroll-margin-top` clearing the fixed
            header.
          </li>
        </ul>
      </section>
    </main>
  )
}
