"use client"

import { Check, Copy } from "lucide-react"
import { useEffect, useState } from "react"

const COPIED_MS = 2000

export default function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) {
      return
    }
    const timer = setTimeout(() => setCopied(false), COPIED_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
    } catch {
      // Clipboard access can be blocked. The command stays selectable.
      setCopied(false)
    }
  }

  return (
    <div className="copy-command">
      <code>{command}</code>
      <button aria-label={`Copy: ${command}`} onClick={copy} type="button">
        {copied ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </div>
  )
}
