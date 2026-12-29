"use client"

import { Check, Copy } from "lucide-react"
import { useEffect, useState } from "react"

const FEEDBACK_MS = 2000
const LABELS = { idle: "Copy for AI", copied: "Copied", failed: "Copy failed" }

async function fetchText(href: string) {
  const response = await fetch(href)
  if (!response.ok) {
    throw new Error(`${href} answered ${response.status}`)
  }
  return new Blob([await response.text()], { type: "text/plain" })
}

export default function CopyForAi({ href }: { href: string }) {
  const [status, setStatus] = useState<keyof typeof LABELS>("idle")

  useEffect(() => {
    if (status === "idle") {
      return
    }
    const timer = setTimeout(() => setStatus("idle"), FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [status])

  const copy = async () => {
    try {
      // Safari refuses a write that starts after a fetch, so the clipboard gets the promise.
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": fetchText(href) })])
      setStatus("copied")
    } catch {
      setStatus("failed")
    }
  }

  return (
    <>
      <button className="button button-quiet" onClick={copy} type="button">
        {status === "copied" ? (
          <Check aria-hidden="true" size={16} />
        ) : (
          <Copy aria-hidden="true" size={16} />
        )}
        {LABELS[status]}
      </button>
      <span aria-live="polite" className="sr-only">
        {status === "idle" ? "" : LABELS[status]}
      </span>
    </>
  )
}
