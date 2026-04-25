import { createFileRoute } from "@tanstack/react-router"
import { ConvexHttpClient } from "convex/browser"
import { api } from "convex/_generated/api"
import { StreamClient } from "@stream-io/node-sdk"

type StreamWebhookPayload = {
  type?: string
  call_cid?: string
  recording_type?: "composite" | "individual" | "raw"
  egress_id?: string
  call_recording?: {
    url?: string
    filename?: string
  }
}

function getConvexClient() {
  const convexUrl = process.env.VITE_CONVEX_URL
  if (!convexUrl) {
    throw new Error("VITE_CONVEX_URL is not configured")
  }

  return new ConvexHttpClient(convexUrl.trim())
}

function getStreamClient() {
  const apiKey = process.env.STREAM_API_KEY
  const apiSecret = process.env.STREAM_API_SECRET

  if (!apiKey || !apiSecret) {
    throw new Error("STREAM_API_KEY or STREAM_API_SECRET is not configured")
  }

  return new StreamClient(apiKey.trim(), apiSecret.trim())
}

async function persistRecording(payload: StreamWebhookPayload) {
  const callCid = payload.call_cid
  if (!callCid) {
    return
  }

  const convex = getConvexClient()

  if (payload.type === "call.recording_started") {
    await convex.mutation(api.tasks.updateSessionRecording, {
      callCid,
      status: "recording",
      recordingType: payload.recording_type,
      egressId: payload.egress_id,
    })
    return
  }

  if (payload.type === "call.recording_ready") {
    await convex.mutation(api.tasks.updateSessionRecording, {
      callCid,
      status: "ready",
      url: payload.call_recording?.url,
      filename: payload.call_recording?.filename,
      recordingType: payload.recording_type,
      egressId: payload.egress_id,
    })
    return
  }

  if (payload.type === "call.recording_failed") {
    await convex.mutation(api.tasks.updateSessionRecording, {
      callCid,
      status: "failed",
      recordingType: payload.recording_type,
      egressId: payload.egress_id,
    })
  }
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
          await persistRecording(payload)
        } catch (error) {
          console.error("Failed to persist Stream webhook", error)
          return new Response("Webhook processed with errors", { status: 500 })
        }

        return new Response("ok", { status: 200 })
      },
    },
  },
})
