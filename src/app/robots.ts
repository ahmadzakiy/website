import type { MetadataRoute } from "next"
import { siteUrl } from "@/data/profile"

// Every crawler is welcome, AI agents included. Pages that should stay out of search
// say so with `robots: { index: false }`, which a crawler can only read if it may visit.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
