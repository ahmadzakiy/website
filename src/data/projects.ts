export type Project = {
  id: string
  title: string
  category: string
  description: string
  href: string
  thumbnail: string
}

// Curated entries are held to stricter shapes than the component accepts,
// because the stress fixtures feed ProjectShowcase malformed values on purpose.
type CuratedProject = Project & {
  href: `https://${string}`
  thumbnail: `/images/work/${string}.jpg`
}

export const projects: Project[] = [
  {
    id: "pixel",
    thumbnail: "/images/work/razzil-abstract.jpg",
    title: "Mekari Pixel",
    category: "UI/UX - Design system library",
    description:
      "Components, tokens, and documentation for Mekari products. Building MCP tooling so AI agents can work with Pixel.",
    href: "https://docs.mekari.design/",
  },
  {
    id: "bun",
    thumbnail: "/images/work/bun-abstract.jpg",
    title: "Chat with Bun",
    category: "AI · AI agent",
    description:
      "A conversational home on the web. Meet Bun, my AI agent, and ask about my work, ideas, and the things I build.",
    href: "https://zakiy.dev/",
  },
  {
    id: "dota",
    thumbnail: "/images/work/dota-abstract.jpg",
    title: "Dota Wrapped",
    category: "Data - Gaming Report",
    description: "Your year in Dota 2. The wins, the throws, and everything you probably forgot.",
    href: "https://dota-wrapped.zakiy.dev/",
  },
  {
    id: "razzil",
    thumbnail: "/images/work/pixel-abstract.jpg",
    title: "Chat with Razzil",
    category: "AI · AI agent",
    description:
      "Different models. One clear workspace for writing, thinking, and figuring things out.",
    href: "https://razzil.zakiy.dev/",
  },
] satisfies CuratedProject[]
