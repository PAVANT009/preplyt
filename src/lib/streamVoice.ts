import { createServerFn } from "@tanstack/react-start"
import { ConvexHttpClient } from "convex/browser"
import { api } from "convex/_generated/api"
import type { Doc } from "convex/_generated/dataModel"

type VoiceSessionInput = {
  sessionId: string
  userId: string
}

type StartAssistantInput = {
  sessionId: string
}

type RealtimeClientLike = {
  disconnect?: () => Promise<void> | void
  updateSession?: (params: {
    instructions: string
    voice?: string
    modalities?: Array<"text" | "audio">
    turn_detection?: {
      type: "server_vad" | "semantic_vad"
      threshold?: number
      prefix_padding_ms?: number
      silence_duration_ms?: number
    }
  }) => Promise<void>
  createResponse?: (params: {
    instructions: string
    modalities: Array<"text" | "audio">
    conversation: boolean
  }) => Promise<void>
  response?: {
    create: (params: {
      instructions: string
      modalities: Array<"text" | "audio">
      conversation: boolean
    }) => Promise<void>
  }
  send?: (params: {
    type: string
    response: {
      instructions: string
      modalities: Array<"text" | "audio">
      conversation: boolean
    }
  }) => Promise<void>
}

type StreamAssistantStore = Map<string, RealtimeClientLike>

declare global {
  // eslint-disable-next-line no-var
  var __preplytStreamAssistants: StreamAssistantStore | undefined
}

function getAssistantStore(): StreamAssistantStore {
  globalThis.__preplytStreamAssistants ??= new Map<string, RealtimeClientLike>()
  return globalThis.__preplytStreamAssistants
}

function getStreamApiKey() {
  return (
    process.env.STREAM_API_KEY ||
    process.env.VITE_STREAM_API_KEY ||
    process.env.NEXT_PUBLIC_STREAM_API_KEY
  )?.trim()
}

function getStreamApiSecret() {
  return process.env.STREAM_API_SECRET?.trim()
}

function getOpenAiApiKey() {
  return process.env.OPENAI_API_KEY?.trim()
}

type SessionDoc = Doc<"sessions">

function getConvexClient() {
  const convexUrl = process.env.VITE_CONVEX_URL
  if (!convexUrl) {
    throw new Error("VITE_CONVEX_URL is not configured")
  }

  return new ConvexHttpClient(convexUrl.trim())
}

async function loadSession(sessionId: string): Promise<SessionDoc> {
  const convex = getConvexClient()
  const session = await convex.query(api.tasks.getSession, {
    sessionId: sessionId as SessionDoc["_id"],
  })

  if (!session) {
    throw new Error("Session not found")
  }

  return session
}

function buildInstructions(session: SessionDoc) {
  const context = session.extractedContent?.trim() ?? ""
  const trimmedContext =
    context.length > 12000
      ? `${context.slice(0, 12000)}\n\n[Context truncated for token limits.]`
      : context

  return [
    `You are a voice assistant for the session "${session.sessionName}".`,
    "You speak naturally and keep replies concise enough for live conversation.",
    "Use the session prompt and extracted PDF text as the main source of truth.",
    "If the extracted text does not contain the answer, say so clearly.",
    "",
    "Session prompt:",
    session.prompt.trim() || "(no prompt provided)",
    "",
    "Reference text:",
    trimmedContext || "(no extracted text provided)",
  ].join("\n")
}

export const prepareStreamVoiceSession = createServerFn({ method: "POST" })
  .inputValidator((data: VoiceSessionInput) => {
    if (!data || typeof data !== "object") {
      throw new Error("Expected voice session input")
    }

    if (
      typeof data.sessionId !== "string" ||
      typeof data.userId !== "string"
    ) {
      throw new Error("Invalid voice session input")
    }

    return data
  })
  .handler(async ({ data }) => {
    const session = await loadSession(data.sessionId)
    const apiKey = getStreamApiKey()
    const apiSecret = getStreamApiSecret()

    if (!apiKey) throw new Error("STREAM_API_KEY is not configured")
    if (!apiSecret) throw new Error("STREAM_API_SECRET is not configured")

    const { StreamClient } = await import("@stream-io/node-sdk")
    const streamClient = new StreamClient(apiKey, apiSecret)
    const callId = `session-${session._id}`
    const call = streamClient.video.call("default", callId)
    const token = streamClient.generateCallToken({
      user_id: data.userId,
      call_cids: [call.cid],
      validity_in_seconds: 60 * 60 * 6,
    })

    return {
      apiKey,
      callId,
      callType: "default",
      token,
      userId: data.userId,
    }
  })

export const startStreamVoiceAssistant = createServerFn({ method: "POST" })
  .inputValidator((data: StartAssistantInput) => {
    if (!data || typeof data !== "object") {
      throw new Error("Expected assistant input")
    }

    if (typeof data.sessionId !== "string") {
      throw new Error("Invalid assistant input")
    }

    return data
  })
  .handler(async ({ data }) => {
    const session = await loadSession(data.sessionId)
    const store = getAssistantStore()
    const callId = session.streamCallId || `session-${session._id}`

    if (store.has(callId)) {
      return { started: false }
    }

    const apiKey = getStreamApiKey()
    const apiSecret = getStreamApiSecret()
    const openAiApiKey = getOpenAiApiKey()

    if (!apiKey) throw new Error("STREAM_API_KEY is not configured")
    if (!apiSecret) throw new Error("STREAM_API_SECRET is not configured")
    if (!openAiApiKey) throw new Error("OPENAI_API_KEY is not configured")

    const { StreamClient } = await import("@stream-io/node-sdk")
    const streamClient = new StreamClient(apiKey, apiSecret)
    const call = streamClient.video.call("default", callId)
    const realtimeClient = (await streamClient.video.connectOpenAi({
      call,
      agentUserId: `ai-${callId}`,
      openAiApiKey,
      model: "gpt-4o-realtime-preview-2025-06-03",
    })) as RealtimeClientLike

    try {
      await call.update({
        settings_override: {
          transcription: {
            mode: "available",
            audio_only: false,
            quality: "auto_on",
          },
        },
      })
    } catch (error) {
      console.warn("Failed to enable Stream transcription settings:", error)
    }

    await realtimeClient.updateSession?.({
      instructions: buildInstructions(session),
      modalities: ["text", "audio"],
      voice:
        (process.env.OPENAI_REALTIME_VOICE as
          | "verse"
          | "alloy"
          | "ash"
          | "ballad"
          | "coral"
          | "echo"
          | "sage"
          | "shimmer"
          | undefined) || "verse",
      turn_detection: {
        type: "server_vad",
        threshold: 0.5,
        prefix_padding_ms: 200,
        silence_duration_ms: 700,
      },
    })

    try {
      console.log("Starting Stream recording...")
      await call.startRecording({ recording_type: "composite" })
      console.log("Recording started successfully")
    } catch (error) {
      console.error("Failed to start Stream recording:", error)
    }

    try {
      console.log("Starting Stream transcription...")
      await call.startTranscription({ language: "en" })
      console.log("Transcription started successfully")
    } catch (error) {
      console.error("Failed to start Stream transcription:", error)
    }

    store.set(callId, realtimeClient)

    const greeting =
      process.env.OPENAI_REALTIME_GREETING ||
      "I'm in the room. Start speaking when you're ready."

    try {
      if (typeof realtimeClient.createResponse === "function") {
        await realtimeClient.createResponse({
          instructions: greeting,
          modalities: ["audio", "text"],
          conversation: true,
        })
      } else if (typeof realtimeClient.response?.create === "function") {
        await realtimeClient.response.create({
          instructions: greeting,
          modalities: ["audio", "text"],
          conversation: true,
        })
      } else if (typeof realtimeClient.send === "function") {
        await realtimeClient.send({
          type: "response.create",
          response: {
            instructions: greeting,
            modalities: ["audio", "text"],
            conversation: true,
          },
        })
      }
    } catch (error) {
      console.warn("Failed to send assistant greeting:", error)
    }

    return { started: true }
  })

export const stopStreamVoiceAssistant = createServerFn({ method: "POST" })
  .inputValidator((data: { sessionId: string }) => {
    if (!data || typeof data !== "object" || typeof data.sessionId !== "string") {
      throw new Error("Expected sessionId")
    }
    return data
  })
  .handler(async ({ data }) => {
    const session = await loadSession(data.sessionId)
    const callId = session.streamCallId || `session-${session._id}`
    const store = getAssistantStore()
    const client = store.get(callId)

    try {
      const apiKey = getStreamApiKey()
      const apiSecret = getStreamApiSecret()
      if (apiKey && apiSecret) {
        const { StreamClient } = await import("@stream-io/node-sdk")
        const streamClient = new StreamClient(apiKey, apiSecret)
        const call = streamClient.video.call("default", callId)
        try {
          await call.stopTranscription()
        } catch (error) {
          console.warn("Failed to stop Stream transcription:", error)
        }
        try {
          await call.stopRecording({ recording_type: "composite" })
        } catch (error) {
          console.warn("Failed to stop Stream recording:", error)
        }
      }

      await client?.disconnect?.()
    } finally {
      store.delete(callId)
    }

    return { stopped: Boolean(client) }
  })
