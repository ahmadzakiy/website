export type Role = {
  company: string
  title: string
  start: number
  end: number | "Present"
  summary: string
  highlights: { title?: string; items: string[] }[]
  docs?: { label: string; href: string }[]
}

export const siteUrl = "https://ahmadzakiy.com"

export const summary =
  "Design Engineer with 8+ years in frontend engineering and design systems, helping people and AI agents turn ideas into working software."

export const background =
  "I’m a Design Engineer in Jakarta. I started in frontend engineering, moved into design systems, and now help make those systems usable by AI agents."

export const email = "in.zakiy@gmail.com"

// The PDF has its own copy of the facts below. CONTENT.md says how to update it.
export const cvPath = "/ahmad-zakiy-cv.pdf"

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
    docs: [{ label: "Mekari Pixel docs", href: pixelDocsUrl }],
  },
  {
    company: "Bukalapak",
    title: "UX Engineer / Frontend Engineer",
    start: 2019,
    end: 2022,
    summary:
      "Maintained Bazaar, Bukalapak’s design system, and worked across product design and frontend engineering on customer and internal tools.",
    highlights: [
      {
        title: "Design system",
        items: [
          "Built and maintained Bazaar’s Vue component libraries for desktop and mobile web.",
          "Supported shared and team-specific components, design tokens, icons, and illustrations.",
          "Wrote the guide that takes engineers from a Figma handoff to a working page, and on to contributing to Bazaar.",
        ],
      },
      {
        title: "Product",
        items: [
          "Migrated the Single KYC experience from native to WebView.",
          "Developed fraud-detection dashboards and internal operations interfaces.",
        ],
      },
    ],
    // The main Bazaar site asks for a company login. These are public.
    docs: [
      { label: "Bazaar desktop web", href: "https://bazaar-dweb.bukalapak.design" },
      { label: "Bazaar mobile web", href: "https://bazaar-mweb.bukalapak.design" },
      { label: "Bazaar icons", href: "https://bazaar-visual.bukalapak.design" },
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

// Tells search engines and agents who this site is about, as schema.org data.
export const profileJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: siteUrl,
  mainEntity: {
    "@type": "Person",
    name: "Ahmad Zakiy",
    alternateName: "Zakiy",
    jobTitle: "Design Engineer",
    description: summary,
    url: siteUrl,
    image: `${siteUrl}/zakiy.png`,
    address: { "@type": "PostalAddress", addressLocality: "Jakarta", addressCountry: "ID" },
    worksFor: { "@type": "Organization", name: roles[0].company },
    alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
    sameAs: socialLinks.map(({ href }) => href),
  },
}
