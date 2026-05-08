import { inngest } from "../../convex/inngest-client.js"
import { ConvexHttpClient } from "convex/browser"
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

// Export the core transcription logic so it can be called directly
export async function processTranscriptionDirect(callCid, transcriptionUrl) {
  console.log("[TRANSCRIPTION] Processing transcription:", {
    callCid,
    transcriptionUrl,
  })

  // Fetch transcript
  console.log("[TRANSCRIPTION] Fetching transcript from URL")
  const response = await fetch(transcriptionUrl)
  const transcript = await response.text()
  console.log("[TRANSCRIPTION] Transcript fetched, length:", transcript.length)

  // Summarize with OpenAI
  console.log("[TRANSCRIPTION] Sending transcript to OpenAI for summarization")
  const client = getOpenAiClient()
  const aiResponse = await client.chat.completions.create({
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
  const summary = aiResponse.choices[0].message.content || ""
  console.log("[TRANSCRIPTION] Summary generated:", summary)

  // Save summary to Convex
  console.log("[TRANSCRIPTION] Saving summary to Convex")
  const convex = getConvexClient()
  await convex.mutation("tasks:updateSessionTranscriptSummary", {
    callCid,
    summary,
  })
  console.log("[TRANSCRIPTION] Summary saved successfully")

  return { summary }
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
    const { callCid, transcriptionUrl } = event.data
    
    const result = await step.run("process-transcription", async () => {
      return await processTranscriptionDirect(callCid, transcriptionUrl)
    })

    return result
  }
)
