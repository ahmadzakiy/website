import type { NextConfig } from "next"

const nextConfig: NextConfig = {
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
