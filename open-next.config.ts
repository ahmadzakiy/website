import { defineCloudflareConfig } from "@opennextjs/cloudflare"
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache"

// Pages made at build time come from the static files, not from a new render on each
// visit. This cache cannot refresh a page, so a page with a `revalidate` time needs another one.
// Cache interception stays off: it lets browsers show a page from before the last deploy.
export default defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache })
