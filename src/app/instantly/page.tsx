import type { Metadata } from "next"
import InstantlyRebuild from "./instantly-rebuild"

export const metadata: Metadata = {
  title: { absolute: "Instantly — Rebuild" },
  description: "Instantly.ai homepage rebuilt section by section in this project.",
  robots: { index: false },
}

export default function InstantlyPage() {
  return <InstantlyRebuild />
}
