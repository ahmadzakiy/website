import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      // Files imported with `?raw` become strings. The skills page uses this.
      "*.md": { condition: { query: "?raw" }, type: "text" },
    },
  },
  redirects() {
    return [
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
