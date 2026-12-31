import type { MetadataRoute } from "next"
import { siteUrl } from "@/data/profile"

const pages = ["/", "/work", "/skills", "/notes", "/agents", "/design-system", "/contact"]

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((page) => ({ url: new URL(page, siteUrl).href }))
}
