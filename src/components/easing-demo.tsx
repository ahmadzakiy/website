"use client"

import { useState } from "react"

/** Moves two dots over the same distance in the same time, so only the curve differs. */
export default function EasingDemo() {
  const [moved, setMoved] = useState(false)
  return (
    <div className="easing-demo" data-moved={moved || undefined}>
      <button className="button button-quiet" onClick={() => setMoved(!moved)} type="button">
        Move the dots
      </button>
      <div>
        <code>--ease-out</code>
        <span className="easing-track" />
        <code>linear</code>
        <span className="easing-track" data-linear />
      </div>
    </div>
  )
}
