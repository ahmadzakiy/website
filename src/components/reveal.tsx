"use client"

import { type MotionValue, motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { type CSSProperties, type ReactNode, useCallback, useRef } from "react"

const SCRUB_OFFSET: ["start end", "start center"] = ["start end", "start center"]
const ENTER_Y = 28
const OPACITY_END = 0.45

type RevealTag = "a" | "article" | "div" | "h1" | "h2" | "p" | "section" | "span"

type RevealProps = {
  as?: RevealTag
  "aria-labelledby"?: string
  children: ReactNode
  className?: string
  href?: string
  id?: string
  rel?: string
  target?: string
  style?: CSSProperties
}

type ScrubStyle = {
  opacity?: MotionValue<number>
  y?: MotionValue<number>
}

function useScrubStyle(reduceMotion: boolean) {
  const targetRef = useRef<HTMLElement | null>(null)
  const setTarget = useCallback((node: HTMLElement | null) => {
    targetRef.current = node
  }, [])
  const { scrollYProgress } = useScroll({ offset: SCRUB_OFFSET, target: targetRef })
  const opacity = useTransform(scrollYProgress, [0, OPACITY_END], [0, 1])
  const y = useTransform(scrollYProgress, [0, 1], [ENTER_Y, 0])

  const style: ScrubStyle = reduceMotion ? { opacity } : { opacity, y }
  return { ref: setTarget, style }
}

export function RevealGroup({ as = "div", children, className, ...rest }: RevealProps) {
  if (as === "section") {
    return (
      <section {...rest} className={className}>
        {children}
      </section>
    )
  }

  return (
    <div {...rest} className={className}>
      {children}
    </div>
  )
}

export function Reveal({
  as = "div",
  children,
  className,
  href,
  style: styleProp,
  ...rest
}: RevealProps) {
  const reduceMotion = useReducedMotion()
  const { ref, style } = useScrubStyle(reduceMotion ?? false)
  const mergedStyle = { ...styleProp, ...style }

  switch (as) {
    case "a":
      return (
        <motion.a {...rest} className={className} href={href} ref={ref} style={mergedStyle}>
          {children}
        </motion.a>
      )
    case "article":
      return (
        <motion.article {...rest} className={className} ref={ref} style={mergedStyle}>
          {children}
        </motion.article>
      )
    case "h1":
      return (
        <motion.h1 {...rest} className={className} ref={ref} style={mergedStyle}>
          {children}
        </motion.h1>
      )
    case "h2":
      return (
        <motion.h2 {...rest} className={className} ref={ref} style={mergedStyle}>
          {children}
        </motion.h2>
      )
    case "p":
      return (
        <motion.p {...rest} className={className} ref={ref} style={mergedStyle}>
          {children}
        </motion.p>
      )
    case "section":
      return (
        <motion.section {...rest} className={className} ref={ref} style={mergedStyle}>
          {children}
        </motion.section>
      )
    case "span":
      return (
        <motion.span {...rest} className={className} ref={ref} style={mergedStyle}>
          {children}
        </motion.span>
      )
    default:
      return (
        <motion.div {...rest} className={className} ref={ref} style={mergedStyle}>
          {children}
        </motion.div>
      )
  }
}
