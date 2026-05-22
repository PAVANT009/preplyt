import { createFileRoute } from "@tanstack/react-router"
import { StreamClient } from "@stream-io/node-sdk"
import {
  persistStreamWebhook,
  type StreamWebhookPayload,
} from "@/lib/streamWebhook"

function getStreamClient() {
  const apiKey = process.env.STREAM_API_KEY
  const apiSecret = process.env.STREAM_API_SECRET

  if (!apiKey || !apiSecret) {
    throw new Error("STREAM_API_KEY or STREAM_API_SECRET is not configured")
  }

  return new StreamClient(apiKey.trim(), apiSecret.trim())
}

export const Route = createFileRoute("/api/webhook")({
  component: () => null,
  server: {
    handlers: {
      GET: () => new Response("OK"),
      POST: async ({ request }) => {
        const signature = request.headers.get("x-signature")?.trim()
        if (!signature) {
          return Response.json({ error: "Missing signature" }, { status: 400 })
        }

        const body = await request.text()
        const streamClient = getStreamClient()

        if (!streamClient.verifyWebhook(body, signature)) {
          return Response.json({ error: "Invalid signature" }, { status: 401 })
        }

        let payload: StreamWebhookPayload
        try {
          payload = JSON.parse(body) as StreamWebhookPayload
        } catch {
          return Response.json({ error: "Invalid JSON payload" }, { status: 400 })
        }

        try {
          const result = await persistStreamWebhook(payload)
          return Response.json({ ok: true, ...result })
        } catch (error) {
          console.error("[api/webhook] Failed to process Stream webhook", error)
          return Response.json(
            { error: "Webhook processed with errors" },
            { status: 500 },
          )
        }
      },
    },
  },
})
