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

export const Route = createFileRoute("/stream/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const signature = request.headers.get("x-signature")?.trim()
        if (!signature) {
          return new Response("Missing signature", { status: 400 })
        }

        const body = await request.text()
        const streamClient = getStreamClient()
        console.log("[stream webhook] headers", {
          signaturePresent: Boolean(signature),
          apiKeyPresent: Boolean(process.env.STREAM_API_KEY?.trim()),
          secretPresent: Boolean(process.env.STREAM_API_SECRET?.trim()),
          bodyLength: body.length,
        })
        if (!streamClient.verifyWebhook(body, signature)) {
          console.warn("[stream webhook] invalid signature")
          return new Response("Invalid signature", { status: 401 })
        }

        let payload: StreamWebhookPayload
        try {
          payload = JSON.parse(body) as StreamWebhookPayload
        } catch {
          return new Response("Invalid JSON payload", { status: 400 })
        }

        try {
          await persistStreamWebhook(payload)
        } catch (error) {
          console.error("Failed to persist Stream webhook", error)
          return new Response("Webhook processed with errors", { status: 500 })
        }

        return new Response("ok", { status: 200 })
      },
    },
  },
})
