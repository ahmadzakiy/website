export type Role = {
  company: string
  title: string
  start: number
  end: number | "Present"
  summary: string
  highlights: { title?: string; items: string[] }[]
}

export const email = "in.zakiy@gmail.com"

export const socialLinks = [
  { label: "GitHub", href: "https://github.com/ahmadzakiy" },
  { label: "LinkedIn", href: "https://linkedin.com/in/ahmadzakiy" },
] as const

// The bare domain answers with storage XML instead of the docs.
export const pixelDocsUrl = "https://docs.mekari.design/index.html"

// Newest first. Counts match the public Pixel docs as of 2026-12-24.
export const roles: Role[] = [
  {
    company: "Mekari",
    title: "Senior UX Engineer",
    start: 2022,
    end: "Present",
    summary:
      "I help build and maintain Mekari Pixel, the design system shared by products including Jurnal, Talenta, and Qontak, and help turn it into something AI agents can use too.",
    highlights: [
      {
        title: "Design system",
        items: [
          "Build and maintain a library of 105+ components, 39+ pattern collections, and 58+ page templates.",
          "Develop page blocks, design tokens, and implementation guidelines across Vue 2, Vue 3, and Nuxt.",
          "Contribute to Token 2.4, the Enterprise theme, dark mode, and Nuxt 4 compatibility.",
        ],
      },
      {
        title: "AI agents",
        items: [
          "Help open Pixel to agents through a remote MCP server and semantic documentation search.",
          "Develop a Figma-to-Pixel workflow that generates Vue components from Pixel conventions.",
          "Create Agent Skills, and evaluation tests that check AI-generated interfaces against Pixel’s standards.",
        ],
      },
      {
        title: "Design to code",
        items: [
          "Coach product designers in AI-assisted coding and code-based prototyping.",
          "Set up starter templates and handoff workflows that take a prototype into engineering.",
        ],
      },
    ],
  },
  {
    company: "Bukalapak",
    title: "UX Engineer / Frontend Engineer",
    start: 2019,
    end: 2022,
    summary:
      "Worked across product design and frontend engineering on reusable web foundations and internal tools.",
    highlights: [
      {
        items: [
          "Built and maintained the Bazaar UI libraries for desktop and mobile web.",
          "Migrated the Single KYC experience from native to WebView.",
          "Developed fraud-detection dashboards and internal operations interfaces.",
        ],
      },
    ],
  },
  {
    company: "tiket.com",
    title: "Frontend Engineer",
    start: 2018,
    end: 2019,
    summary:
      "Built refund and Help Center features for customers with React, Redux, Apollo, and GraphQL.",
    highlights: [],
  },
  {
    company: "NoLimit",
    title: "Frontend Engineer",
    start: 2017,
    end: 2018,
    summary:
      "Built customer service and social media monitoring tools with React, MobX, Apollo, and GraphQL.",
    highlights: [],
  },
]

export const toolkit = [
  {
    area: "Design engineering",
    skills:
      "Design systems, component architecture, interaction design, design tokens, code-based prototyping",
  },
  {
    area: "AI and agents",
    skills:
      "MCP, Agent Skills, agent-ready documentation, Figma-to-code workflows, AI-generated UI evaluation",
  },
  {
    area: "Frontend",
    skills:
      "TypeScript, JavaScript, HTML, CSS, React, Vue, Next.js, Nuxt, Astro, Node.js, GraphQL, Tailwind CSS, Panda CSS, Radix UI, Storybook",
  },
  {
    area: "Design and delivery",
    skills: "Figma, Framer, technical documentation, Vercel, Netlify, VPS",
  },
] as const

export const education = {
  school: "Telkom University",
  degree: "Bachelor of Telecommunication Engineering",
  year: 2016,
} as const
