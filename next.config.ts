import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      // Files imported with `?raw` become strings. The skills page uses this.
      "*.md": { condition: { query: "?raw" }, type: "text" },
    },
  },
  // The Worker has no image optimizer: it sent every file as is, and without a cache time.
  images: { unoptimized: true },
  // The site for AI agents: see src/lib/agent-files.ts.
  rewrites() {
    const markdown = [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }] as const
    return {
      // Before files, because these paths are also pages.
      beforeFiles: [
        { source: "/llms.txt", destination: "/md/index" },
        { source: "/llms-full.txt", destination: "/md/full" },
        { source: "/:page(work|skills|notes|contact|design).md", destination: "/md/:page" },
        { source: "/", destination: "/md/index", has: [...markdown] },
        { source: "/agents", destination: "/md/index", has: [...markdown] },
        { source: "/design-system", destination: "/md/design", has: [...markdown] },
        {
          source: "/:page(work|skills|notes|contact)",
          destination: "/md/:page",
          has: [...markdown],
        },
      ],
      afterFiles: [],
      fallback: [],
    }
  },
  redirects() {
    return [
      // One address per page, or search engines pick one themselves.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.ahmadzakiy.com" }],
        destination: "https://ahmadzakiy.com/:path*",
        permanent: true,
      },
      { source: "/projects", destination: "/work", permanent: true },
      { source: "/figma", destination: "/work", permanent: true },
      { source: "/links", destination: "/contact", permanent: true },
    ]
  },
}

export default nextConfig

// Enable calling `getCloudflareContext()` in `next dev`.
// See https://opennext.js.org/cloudflare/bindings#local-access-to-bindings.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare"

// biome-ignore lint/nursery/noFloatingPromises: OpenNext documents this as fire-and-forget.
initOpenNextCloudflareForDev()
