"use client"

import { useEffect, useState } from "react"

type SectionNavProps = { label: string; sections: readonly { id: string; title: string }[] }

/** Links to the sections of a long page, and marks the one in the middle of the screen. */
export default function SectionNav({ label, sections }: SectionNavProps) {
  const [current, setCurrent] = useState("")

  useEffect(() => {
    // Runs when a section passes the middle. The current one is the last that started above it.
    const observer = new IntersectionObserver(
      () => {
        const middle = window.innerHeight / 2 + 1
        const isAbove = ({ id }: { id: string }) =>
          (document.getElementById(id)?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY) <=
          middle
        setCurrent(sections.findLast(isAbove)?.id ?? "")
      },
      { rootMargin: "-50% 0px" },
    )
    for (const { id } of sections) {
      const section = document.getElementById(id)
      if (section) {
        observer.observe(section)
      }
    }
    return () => observer.disconnect()
  }, [sections])

  return (
    <nav aria-label={label} className="section-nav">
      {sections.map(({ id, title }) => (
        <a aria-current={id === current ? "true" : undefined} href={`#${id}`} key={id}>
          {title}
        </a>
      ))}
    </nav>
  )
}
