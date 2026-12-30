import type { HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

type RevealProps = HTMLAttributes<HTMLElement> & {
  as?: "article" | "div" | "h1" | "h2" | "p" | "section" | "span"
}

export function RevealGroup({ as: Tag = "div", ...props }: RevealProps) {
  return <Tag {...props} />
}

// Fades in and rises with the scroll. See .reveal in portfolio.css.
export function Reveal({ as: Tag = "div", className, ...props }: RevealProps) {
  return <Tag {...props} className={cn("reveal", className)} />
}
