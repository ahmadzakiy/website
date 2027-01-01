export type LinkItem = {
  href: `https://${string}`
  title: string
}

export type NotesData = {
  articles: LinkItem[]
  websites: LinkItem[]
  tools: LinkItem[]
}

// New links go at the end of their list.
export const notesData: NotesData = {
  articles: [
    {
      href: "https://about.google/company-info/philosophy/",
      title: "Ten Things We Know to be True",
    },
    {
      href: "https://a16z.com/why-software-is-eating-the-world/",
      title: "Why Software Is Eating the World",
    },
    {
      href: "https://web.dev/articles/howbrowserswork",
      title: "How Browsers Work",
    },
    {
      href: "https://3perf.com/talks/web-perf-101/",
      title: "Web Performance 101",
    },
    {
      href: "https://oreilly.com/library/view/what-is-the/9781492072973/ch01.html",
      title: "What is Token Economy?",
    },
    {
      href: "https://ethereum.org/en/web3/",
      title: "Introduction to Web3",
    },
    {
      href: "https://react.dev/learn/thinking-in-react",
      title: "Thinking in React",
    },
    {
      href: "https://daneden.me/blog/2020/anatomy-of-a-typed-react-component",
      title: "Anatomy of a Typed React Component",
    },
    {
      href: "https://ui.dev/why-react-query",
      title: "Why React Query",
    },
    {
      href: "https://pomb.us/build-your-own-react/",
      title: "Build Your Own React",
    },
    {
      href: "https://bradfrost.com/blog/post/css-architecture-for-design-systems/",
      title: "CSS Architecture for Design Systems",
    },
    {
      href: "https://adamwathan.me/css-utility-classes-and-separation-of-concerns/",
      title: "CSS Utility Classes and Separation of Concerns",
    },
    {
      href: "https://antfu.me/posts/reimagine-atomic-css",
      title: "Reimagine Atomic CSS",
    },
    {
      href: "https://www.nngroup.com/articles/ten-usability-heuristics/",
      title: "Ten Usability Heuristics for User Interface Design",
    },
    {
      href: "https://www.canva.com/learn/design-elements-principles/",
      title: "Design Elements and Principles",
    },
    {
      // Spotify closed its design site, so this is the archived copy.
      href: "https://web.archive.org/web/20250917091617/https://spotify.design/article/the-paradox-of-design-systems",
      title: "The Paradox of Design Systems",
    },
    {
      href: "https://svelte.dev/blog/frameworks-without-the-framework",
      title: "Frameworks without the Framework",
    },
    {
      href: "https://www.jantakacs.com/the-story-of-figma-living-long-enough-as-a-hero-to-become-a-villain",
      title: "The Story of Figma",
    },
    {
      href: "https://madebyevan.com/figma/webassembly-cut-figmas-load-time-by-3x/",
      title: "WebAssembly Cut Figma's Load Time by 3x",
    },
    {
      href: "https://dev.to/emmabostian/ux-engineering-3hem",
      title: "UX Engineering",
    },
    {
      href: "https://overreacted.io/the-elements-of-ui-engineering/",
      title: "The Elements of UI Engineering",
    },
    {
      href: "https://tobiasahlin.com/blog/meaningful-motion-w-action-driven-animation/",
      title: "Meaningful Motion with Action-Driven Animation",
    },
    {
      href: "https://pudding.cool/2018/02/waveforms/",
      title: "Let's Learn About Waveforms",
    },
    {
      href: "https://leerob.com/product-engineers",
      title: "Product Engineers",
    },
    {
      href: "https://leerob.com/ai",
      title: "Understanding AI",
    },
    {
      href: "https://substack.com/home/post/p-164288010",
      title: "The Prompt Engineering Playbook for Programmers",
    },
    {
      href: "https://www.anthropic.com/engineering/building-effective-agents",
      title: "Building Effective Agents",
    },
    {
      href: "https://vercel.com/blog/model-context-protocol-mcp-explained",
      title: "MCP Explained",
    },
    {
      href: "https://addyo.substack.com/p/how-modern-browsers-work?publication_id=2115638&post_id=173324218&isFreemail=true&r=nvbwo&triedRedirect=true",
      title: "How Modern Browsers Work",
    },
    {
      href: "https://vercel.com/design/guidelines",
      title: "Web Interface Guidelines",
    },
    {
      href: "https://www.suffsyed.com/futurememo/why-im-leaving-design",
      title: "Why I'm Leaving Design",
    },
    {
      href: "https://steipete.me/posts/2025/shipping-at-inference-speed",
      title: "Shipping at Inference Speed",
    },
    {
      href: "https://jakub.kr/writing/details-that-make-interfaces-feel-better",
      title: "Details that Make Interfaces Feel Better",
    },
  ],
  websites: [
    {
      href: "https://www.nissan-global.com/EN/HERITAGE_COLLECTION/",
      title: "Nissan Heritage Collection",
    },
    {
      href: "https://sony.com/en/SonyInfo/design/gallery/",
      title: "Sony Design Gallery",
    },
    {
      href: "https://casio.com/intl/watches/casio/standard/vintage/",
      title: "Casio Vintage Watches",
    },
    {
      href: "https://lawsofux.com/",
      title: "Laws of UX",
    },
    {
      href: "https://designsystems.surf/design-systems",
      title: "Design Systems Gallery",
    },
  ],
  tools: [
    {
      href: "https://www.notion.so/",
      title: "Notion",
    },
    {
      href: "https://www.figma.com/",
      title: "Figma",
    },
    {
      href: "https://www.tldraw.com",
      title: "tldraw",
    },
    {
      href: "https://jsoncrack.com/editor",
      title: "JSON Crack",
    },
    {
      href: "https://transform.tools/",
      title: "Transform Tools",
    },
    {
      href: "https://layout.bradwoods.io/",
      title: "CSS Grid generator",
    },
    {
      href: "https://tailwindcss.com/",
      title: "Tailwind CSS",
    },
    {
      href: "https://www.radix-ui.com/",
      title: "Radix UI",
    },
    {
      href: "https://ui.shadcn.com/",
      title: "Shadcn UI",
    },
    {
      href: "https://motion.dev/",
      title: "Motion",
    },
  ],
}
