// What /design-system shows. The values of the colors are read from the page itself, and
// tests/design-system.test.ts keeps the rest in step with src/app/portfolio.css.

export const sections = [
  { id: "tokens", title: "Tokens" },
  { id: "components", title: "Components" },
  { id: "patterns", title: "Patterns" },
  { id: "visuals", title: "Visuals" },
  { id: "design-md", title: "DESIGN.md" },
] as const

export type SectionId = (typeof sections)[number]["id"]

export const sourceUrl = (path: string) => `https://github.com/ahmadzakiy/website/blob/main/${path}`

export const colorTokens = [
  { name: "--page", use: "Page background, and the sky of the hero" },
  { name: "--surface", use: "Quiet areas on the page" },
  { name: "--card", use: "Raised areas and previews" },
  { name: "--line", use: "Borders and dividers" },
  { name: "--ink", use: "Headings and text" },
  { name: "--muted", use: "Secondary text" },
  { name: "--blue", use: "Focus rings and small accents" },
  { name: "--primary", use: "The main button" },
  { name: "--primary-hover", use: "The main button under the pointer" },
  { name: "--on-primary", use: "Text on the main button" },
] as const

// `selector` is the rule in portfolio.css that sets this style on the real pages. `size` is
// the token behind it. A phone changes the token, so the samples follow.
export const typeScale = [
  {
    name: "Hero headline",
    selector: ".home-hero h1",
    size: "--size-hero",
    sample: "Building interfaces",
    style: {
      fontSize: "var(--size-hero)",
      fontWeight: "650",
      lineHeight: "1.04",
      letterSpacing: "var(--tracking-hero)",
    },
  },
  {
    name: "Page headline",
    selector: ".page-intro h1",
    size: "--size-page",
    sample: "Things I teach",
    style: {
      fontSize: "var(--size-page)",
      fontWeight: "600",
      lineHeight: "1.06",
      letterSpacing: "-0.06em",
    },
  },
  {
    name: "Section heading",
    selector: ".section-heading h2",
    size: "--size-section",
    sample: "Systems, agents, and experiments.",
    style: {
      fontSize: "var(--size-section)",
      fontWeight: "600",
      lineHeight: "1.2",
      letterSpacing: "-0.04em",
    },
  },
  {
    name: "Lead",
    selector: ".page-intro > p:not(.eyebrow)",
    size: "--size-lead",
    sample: "Articles, websites, and tools I keep coming back to.",
    style: { fontSize: "var(--size-lead)", lineHeight: "1.7", color: "var(--muted)" },
  },
  {
    name: "Eyebrow",
    selector: ".eyebrow",
    size: "--size-eyebrow",
    sample: "Selected work",
    style: {
      fontSize: "var(--size-eyebrow)",
      fontWeight: "500",
      letterSpacing: "0.015em",
      color: "var(--muted)",
    },
  },
] as const
