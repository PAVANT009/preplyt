import { inngest } from "./client"
import { ConvexHttpClient } from "convex/browser"
import { api } from "convex/_generated/api"
import OpenAI from "openai"

const getConvexClient = () => {
  const convexUrl = process.env.VITE_CONVEX_URL
  if (!convexUrl) throw new Error("VITE_CONVEX_URL not configured")
  return new ConvexHttpClient(convexUrl.trim())
}

const getOpenAiClient = () => {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) throw new Error("OPENAI_API_KEY not configured")
  return new OpenAI({ apiKey })
}

export const processRecording = inngest.createFunction(
  { id: "process-recording", name: "Process Recording" },
  { event: "recording.ready" },
  async ({ event, step }) => {
    console.log("[Inngest] Processing recording:", {
      callCid: event.data.callCid,
      recordingUrl: event.data.recordingUrl,
    })

    await step.run("log-recording", async () => {
      console.log("[Inngest] Recording event received:", {
        callCid: event.data.callCid,
        url: event.data.recordingUrl,
        filename: event.data.filename,
      })
    })

    return { processed: true }
  }
)

export const processTranscription = inngest.createFunction(
  { id: "process-transcription", name: "Process Transcription" },
  { event: "transcription.ready" },
  async ({ event, step }) => {
    console.log("[Inngest] Processing transcription:", {
      callCid: event.data.callCid,
      transcriptionUrl: event.data.transcriptionUrl,
    })

    const transcript = await step.run("fetch-transcript", async () => {
      console.log("[Inngest] Fetching transcript from URL")
      const response = await fetch(event.data.transcriptionUrl)
      const text = await response.text()
      console.log("[Inngest] Transcript fetched, length:", text.length)
      return text
    })

    const summary = await step.run("summarize-with-openai", async () => {
      console.log("[Inngest] Sending transcript to OpenAI for summarization")
      const client = getOpenAiClient()
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "Summarize the following transcript in less than 60 words.",
          },
          {
            role: "user",
            content: transcript,
          },
        ],
      })
      const summaryText = response.choices[0].message.content || ""
      console.log("[Inngest] Summary generated:", summaryText)
      return summaryText
    })

    await step.run("save-summary-to-convex", async () => {
      console.log("[Inngest] Saving summary to Convex")
      const convex = getConvexClient()
      await convex.mutation(api.tasks.updateSessionTranscriptSummary, {
        callCid: event.data.callCid,
        summary,
      })
      console.log("[Inngest] Summary saved successfully")
    })

    return { processed: true, summary }
  }
)

