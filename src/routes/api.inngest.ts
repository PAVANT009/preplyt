import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/inngest")({
  component: () => null,
  server: {
    handlers: {
      GET: () => new Response("OK"),
      POST: () => new Response("OK"),
    },
  },
})

