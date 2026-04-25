import { useEffect, useMemo, useRef, useState } from "react"
import { useQuery } from "convex/react"
import { createFileRoute } from "@tanstack/react-router"
import { useServerFn } from "@tanstack/react-start"
import type { Id } from "convex/_generated/dataModel"
import "@stream-io/video-react-sdk/dist/css/styles.css"
import { StreamCall, StreamVideo, StreamVideoClient, SpeakerLayout, CallControls } from "@stream-io/video-react-sdk"

import { api } from "convex/_generated/api"
import {
  prepareStreamVoiceSession,
  startStreamVoiceAssistant,
  stopStreamVoiceAssistant,
} from "@/lib/streamVoice"

type StreamCredentials = {
  apiKey: string
  callId: string
  callType: "default"
  token: string
  userId: string
}

type VisitorProfile = {
  id: string
  name: string
}

const VISITOR_KEY = "preplyt.stream.visitor"

export const Route = createFileRoute("/_app/session/$id")({
  component: SessionRoute,
})

function SessionRoute() {
  const { id } = Route.useParams()
  const session = useQuery(api.tasks.getSession, {
    sessionId: id as Id<"sessions">,
  })
  const prepareSessionFn = useServerFn(prepareStreamVoiceSession)
  const startAssistantFn = useServerFn(startStreamVoiceAssistant)
  const stopAssistantFn = useServerFn(stopStreamVoiceAssistant)

  const [visitor, setVisitor] = useState<VisitorProfile | null>(null)
  const [credentials, setCredentials] = useState<StreamCredentials | null>(null)
  const [client, setClient] = useState<StreamVideoClient | null>(null)
  const [joinError, setJoinError] = useState<string | null>(null)
  const [isJoining, setIsJoining] = useState(false)
  const [isJoined, setIsJoined] = useState(false)
  const assistantStartedRef = useRef(false)
  const isLeavingRef = useRef(false)

  useEffect(() => {
    const stored = window.localStorage.getItem(VISITOR_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as VisitorProfile
        if (parsed.id && parsed.name) {
          setVisitor(parsed)
          return
        }
      } catch {
        // Fall through and generate a new profile.
      }
    }

    const id = `visitor-${crypto.randomUUID().slice(0, 8)}`
    const profile: VisitorProfile = { id, name: "Guest" }
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify(profile))
    setVisitor(profile)
  }, [])

  useEffect(() => {
    if (!session || !visitor) {
      return
    }

    let cancelled = false

    void (async () => {
      try {
        const result = (await prepareSessionFn({
          data: {
            sessionId: id,
            userId: visitor.id,
          },
        })) as StreamCredentials

        if (!cancelled) {
          setCredentials(result)
        }
      } catch (error) {
        if (!cancelled) {
          setJoinError(error instanceof Error ? error.message : "Failed to prepare Stream session.")
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [
    id,
    prepareSessionFn,
    session?._id,
    session?.sessionName,
    session?.prompt,
    session?.extractedContent,
    visitor?.id,
    visitor?.name,
  ])

  useEffect(() => {
    if (!credentials) {
      return
    }

    let cancelled = false
    let nextClient: StreamVideoClient | null = null

    try {
      nextClient = StreamVideoClient.getOrCreateInstance({
        apiKey: credentials.apiKey,
        user: {
          id: credentials.userId,
          name: visitor?.name ?? "Guest",
        },
        token: credentials.token,
      })

      if (!cancelled) {
        setClient(nextClient)
      }
    } catch (error) {
      if (!cancelled) {
        setJoinError(error instanceof Error ? error.message : "Failed to initialize the Stream client.")
      }
    }

    return () => {
      cancelled = true
      if (nextClient) {
        void nextClient.disconnectUser()
      }
      setClient(null)
    }
  }, [credentials, visitor?.name])

  const call = useMemo(() => {
    if (!client || !credentials) {
      return null
    }

    return client.call(credentials.callType, credentials.callId)
  }, [client, credentials])

  useEffect(() => {
    if (!call || !credentials) {
      return
    }

    let cancelled = false
    isLeavingRef.current = false

    void (async () => {
      setIsJoining(true)
      setJoinError(null)

      try {
        await call.getOrCreate()
        await call.join()
        if (cancelled) {
          return
        }

        setIsJoined(true)

        if (!assistantStartedRef.current) {
          await startAssistantFn({
            data: { sessionId: id },
          })
          assistantStartedRef.current = true
        }
      } catch (error) {
        if (!cancelled) {
          setJoinError(error instanceof Error ? error.message : "Failed to join the call.")
        }
      } finally {
        if (!cancelled) {
          setIsJoining(false)
        }
      }
    })()

    return () => {
      cancelled = true
      setIsJoined(false)
      assistantStartedRef.current = false

      if (!isLeavingRef.current) {
        isLeavingRef.current = true
        void call.leave().catch(() => {})
      }
      void stopAssistantFn({ data: { sessionId: id } }).catch(() => {})
    }
  }, [call, credentials, id, startAssistantFn, stopAssistantFn])

  if (session === undefined) {
    return (
      <main className="px-4 py-12 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-5xl rounded-3xl border border-border bg-card p-8 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Voice session</p>
          <h1 className="mt-2 text-3xl font-bold text-card-foreground">Loading session...</h1>
        </section>
      </main>
    )
  }

  if (!session) {
    return (
      <main className="px-4 py-12 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-5xl rounded-3xl border border-border bg-card p-8 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Voice session</p>
          <h1 className="mt-2 text-3xl font-bold text-card-foreground">Session not found</h1>
        </section>
      </main>
    )
  }

  return (
    <main className="relative overflow-hidden px-4 py-10 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(16,185,129,0.14),_transparent_28%),linear-gradient(to_bottom,_rgba(2,6,23,0.02),_transparent_55%)]" />

      <section className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6">
          <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Voice session</p>
              <h1 className="mt-1 text-3xl font-bold text-card-foreground">{session.sessionName}</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                A live Stream room with an OpenAI voice agent using your prompt and extracted PDF text.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {isJoined ? "Connected" : isJoining ? "Joining..." : "Idle"}
              </span>
              <span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {visitor?.name ?? "Guest"}
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {joinError ? (
              <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                {joinError}
              </div>
            ) : null}

            <div className="rounded-3xl border border-border bg-background p-4">
              {client && credentials ? (
                <StreamVideo client={client}>
                  <StreamCall call={call!}>
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-border bg-muted/60 p-4">
                        <p className="text-sm font-medium text-muted-foreground">Call room</p>
                        <p className="mt-1 text-lg font-semibold text-card-foreground">{credentials.callId}</p>
                        <p className="mt-2 text-sm text-muted-foreground">
                          The assistant will join this room and respond with live audio.
                        </p>
                      </div>

                      <div className="rounded-3xl border border-border bg-card p-3">
                        <SpeakerLayout participantsBarPosition="right" participantsBarLimit={3} />
                      </div>

                      <div className="rounded-2xl border border-border bg-muted/60 p-3">
                        <CallControls
                          onLeave={async () => {
                            if (isLeavingRef.current) {
                              return
                            }

                            isLeavingRef.current = true
                            setIsJoined(false)
                            assistantStartedRef.current = false
                            await stopAssistantFn({ data: { sessionId: id } }).catch(() => {})
                          }}
                        />
                      </div>
                    </div>
                  </StreamCall>
                </StreamVideo>
              ) : (
                <div className="grid min-h-[420px] place-items-center rounded-2xl border border-dashed border-border bg-muted/20 p-6 text-center">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Preparing room</p>
                    <h2 className="mt-2 text-xl font-semibold text-card-foreground">Setting up Stream voice chat</h2>
                    <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                      We are creating your call credentials and attaching the OpenAI assistant.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6">
            <p className="text-sm font-medium text-muted-foreground">Context</p>
            <h2 className="mt-1 text-xl font-semibold text-card-foreground">Prompt</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
              {session.prompt}
            </p>
          </section>

          <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6">
            <p className="text-sm font-medium text-muted-foreground">Reference text</p>
            <h2 className="mt-1 text-xl font-semibold text-card-foreground">Extracted PDF</h2>
            <div className="mt-3 max-h-80 overflow-y-auto rounded-2xl border border-border bg-muted/70 p-4">
              <p className="whitespace-pre-wrap text-sm leading-6 text-card-foreground">
                {session.extractedContent || "No extracted text yet."}
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6">
            <p className="text-sm font-medium text-muted-foreground">Flow</p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
              <li>1. You join the Stream voice room.</li>
              <li>2. The OpenAI assistant joins the same room.</li>
              <li>3. The assistant uses the session prompt and extracted PDF as context.</li>
              <li>4. The Stream room ID is saved on the session record in Convex.</li>
            </ul>
          </section>

          <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6">
            <p className="text-sm font-medium text-muted-foreground">Saved room</p>
            <h2 className="mt-1 text-xl font-semibold text-card-foreground">Stream call ID</h2>
            <p className="mt-3 break-all rounded-2xl border border-border bg-muted/70 p-4 text-sm leading-6 text-card-foreground">
              {session.streamCallCid || session.streamCallId || "No Stream call saved yet."}
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              This is the persisted room identifier you can use to reconnect to the same live Stream call.
            </p>
          </section>

          <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6">
            <p className="text-sm font-medium text-muted-foreground">Recording</p>
            <h2 className="mt-1 text-xl font-semibold text-card-foreground">Saved video</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Status: {session.streamRecordingStatus || "pending"}
            </p>
            {session.streamRecordingUrl ? (
              <div className="mt-4 space-y-3">
                <video
                  className="w-full rounded-2xl border border-border bg-black"
                  controls
                  src={session.streamRecordingUrl}
                />
                <a
                  href={session.streamRecordingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex rounded-full border border-border bg-muted px-4 py-2 text-sm font-medium text-card-foreground transition hover:bg-muted/80"
                >
                  Open recording
                </a>
                {session.streamRecordingFilename ? (
                  <p className="text-xs text-muted-foreground">{session.streamRecordingFilename}</p>
                ) : null}
              </div>
            ) : (
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                The recording will appear here once Stream emits the recording-ready webhook.
              </p>
            )}
          </section>
        </aside>
      </section>
    </main>
  )
}
