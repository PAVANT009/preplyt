import { ConvexHttpClient } from "convex/browser"
import { api } from "convex/_generated/api"

export type StreamWebhookPayload = {
  type?: string
  call_cid?: string
  recording_type?: "composite" | "individual" | "raw"
  egress_id?: string
  call_recording?: {
    url?: string
    filename?: string
  }
  call_transcription?: {
    url?: string
    filename?: string
    session_id?: string
  }
}

type TranscriptLine = {
  type?: string
  start_time?: string
  stop_time?: string
  speaker_id?: string
  text?: string
}

export type PersistedWebhookResult = {
  callCid: string | null
  recordingUpdated: boolean
  transcriptUpdated: boolean
}

function getConvexClient() {
  const convexUrl = process.env.VITE_CONVEX_URL
  if (!convexUrl) {
    throw new Error("VITE_CONVEX_URL is not configured")
  }

  return new ConvexHttpClient(convexUrl.trim())
}

function formatTranscript(raw: string) {
  const lines: string[] = []

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed) {
      continue
    }

    try {
      const entry = JSON.parse(trimmed) as TranscriptLine
      if (entry.type !== "speech" || !entry.text?.trim()) {
        continue
      }

      const speaker = entry.speaker_id?.trim() || "Speaker"
      lines.push(`${speaker}: ${entry.text.trim()}`)
    } catch {
      continue
    }
  }

  return lines.join("\n")
}

async function persistRecording(payload: StreamWebhookPayload) {
  const callCid = payload.call_cid
  if (!callCid) {
    return false
  }

  const convex = getConvexClient()

  if (payload.type === "call.recording_started") {
    await convex.mutation(api.tasks.updateSessionRecording, {
      callCid,
      status: "recording",
      recordingType: payload.recording_type,
      egressId: payload.egress_id,
    })
    return true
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
    return true
  }

  if (payload.type === "call.recording_failed") {
    await convex.mutation(api.tasks.updateSessionRecording, {
      callCid,
      status: "failed",
      recordingType: payload.recording_type,
      egressId: payload.egress_id,
    })
    return true
  }

  return false
}

async function persistTranscript(payload: StreamWebhookPayload) {
  const callCid = payload.call_cid
  const transcriptionUrl = payload.call_transcription?.url
  const transcriptionFilename = payload.call_transcription?.filename

  if (!callCid) {
    return false
  }

  const convex = getConvexClient()

  if (payload.type === "call.transcription_started") {
    await convex.mutation(api.tasks.updateSessionTranscript, {
      callCid,
      status: "recording",
      filename: transcriptionFilename,
    })
    return true
  }

  if (payload.type === "call.transcription_failed") {
    await convex.mutation(api.tasks.updateSessionTranscript, {
      callCid,
      status: "failed",
      filename: transcriptionFilename,
    })
    return true
  }

  if (payload.type !== "call.transcription_ready" || !transcriptionUrl) {
    return false
  }

  const response = await fetch(transcriptionUrl)
  if (!response.ok) {
    throw new Error(`Failed to load transcript: ${response.status}`)
  }

  const rawTranscript = await response.text()
  const transcriptText = formatTranscript(rawTranscript)
  const previewText =
    transcriptText.length > 20000
      ? `${transcriptText.slice(0, 20000)}\n\n[Transcript truncated for storage.]`
      : transcriptText || rawTranscript.slice(0, 20000)

  await convex.mutation(api.tasks.updateSessionTranscript, {
    callCid,
    status: "ready",
    url: transcriptionUrl,
    filename: transcriptionFilename,
    text: previewText,
  })

  return true
}

export async function persistStreamWebhook(
  payload: StreamWebhookPayload,
): Promise<PersistedWebhookResult> {
  const [recordingUpdated, transcriptUpdated] = await Promise.all([
    persistRecording(payload),
    persistTranscript(payload),
  ])

  return {
    callCid: payload.call_cid ?? null,
    recordingUpdated,
    transcriptUpdated,
  }
}

export async function persistTestStreamWebhook(callCid: string) {
  const convex = getConvexClient()

  await Promise.all([
    convex.mutation(api.tasks.updateSessionRecording, {
      callCid,
      status: "ready",
      url: "https://example.com/test-recording.mp4",
      filename: "test-recording.mp4",
      recordingType: "composite",
      egressId: "test-egress",
    }),
    convex.mutation(api.tasks.updateSessionTranscript, {
      callCid,
      status: "ready",
      url: "https://example.com/test-transcript.jsonl",
      filename: "test-transcript.jsonl",
      text: [
        "Interviewer: This is a test transcript from the in-app webhook endpoint.",
        "Assistant: The Stream webhook path is wired through TanStack Start.",
      ].join("\n"),
    }),
    convex.mutation(api.tasks.updateSessionTranscriptSummary, {
      callCid,
      summary:
        "Test webhook completed. Recording and transcript data were saved through the TanStack Start API route.",
    }),
  ])

  return { callCid }
}
