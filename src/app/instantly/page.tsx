import type { Metadata } from "next"
import InstantlyRebuild from "./instantly-rebuild"

export const metadata: Metadata = {
  title: "Instantly — Rebuild",
  description: "Instantly.ai homepage rebuilt section by section in this project.",
}

export default function InstantlyPage() {
  return <InstantlyRebuild />
}
