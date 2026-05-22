import { createFileRoute } from "@tanstack/react-router"
import { persistTestStreamWebhook } from "@/lib/streamWebhook"

type TestWebhookInput = {
  callCid?: unknown
}

export const Route = createFileRoute("/api/webhook/test")({
  component: () => null,
  server: {
    handlers: {
      POST: async ({ request }) => {
        let input: TestWebhookInput

        try {
          input = (await request.json()) as TestWebhookInput
        } catch {
          return Response.json({ error: "Invalid JSON payload" }, { status: 400 })
        }

        if (typeof input.callCid !== "string" || !input.callCid.trim()) {
          return Response.json({ error: "callCid is required" }, { status: 400 })
        }

        try {
          const result = await persistTestStreamWebhook(input.callCid.trim())
          return Response.json({ ok: true, ...result })
        } catch (error) {
          console.error("[api/webhook/test] Failed to process test webhook", error)
          return Response.json(
            { error: "Failed to process test webhook" },
            { status: 500 },
          )
        }
      },
    },
  },
})
