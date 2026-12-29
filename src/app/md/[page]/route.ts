import { findAgentFile } from "@/lib/agent-files"

// next.config.ts maps /llms.txt, /work.md and `Accept: text/markdown` to this route.
export async function GET(request: Request, { params }: { params: Promise<{ page: string }> }) {
  const found = findAgentFile((await params).page)
  if (!found) {
    return new Response("Not found\n", { status: 404 })
  }
  // The .txt files open in a browser tab only when they are served as plain text.
  const isText =
    found.file.endsWith(".txt") && !request.headers.get("accept")?.includes("text/markdown")
  return new Response(await found.read(), {
    headers: {
      "Content-Type": `text/${isText ? "plain" : "markdown"}; charset=utf-8`,
      Vary: "Accept",
    },
  })
}
