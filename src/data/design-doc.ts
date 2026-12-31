// The text becomes part of the bundle, because the worker has no files to read.
const files = import.meta.glob<{ default: string }>("/docs/DESIGN.md", {
  eager: true,
  query: "?raw",
})

export const designDoc = files["/docs/DESIGN.md"].default
