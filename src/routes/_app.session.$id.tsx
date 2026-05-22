import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "convex/react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { Id } from "convex/_generated/dataModel";
import { LoaderIcon } from "lucide-react";
import "@stream-io/video-react-sdk/dist/css/styles.css";
import {
  CallingState,
  SpeakerLayout,
  StreamCall,
  StreamTheme,
  StreamVideo,
  StreamVideoClient,
} from "@stream-io/video-react-sdk";

import { api } from "convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  prepareStreamVoiceSession,
  startStreamVoiceAssistant,
  stopStreamVoiceAssistant,
} from "@/lib/streamVoice";
import type { Call } from "@stream-io/video-react-sdk";

type StreamCredentials = {
  apiKey: string;
  callId: string;
  callType: "default";
  token: string;
  userId: string;
};

type VisitorProfile = {
  id: string;
  name: string;
};

type SessionStage = "lobby" | "call" | "ended";

const VISITOR_KEY = "preplyt.stream.visitor";

export const Route = createFileRoute("/_app/session/$id")({
  component: SessionRoute,
});

function CallLobby({
  meetingName,
  callId,
  isJoining,
  onJoin,
}: {
  meetingName: string;
  callId: string;
  isJoining: boolean;
  onJoin: () => void | Promise<void>;
}) {
  return (
    <div className="grid min-h-[420px] place-items-center rounded-2xl border border-border bg-card/95 p-6 text-center shadow-sm">
      <div className="max-w-md">
        <p className="text-sm font-medium text-muted-foreground">
          Ready to join
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-card-foreground">
          {meetingName}
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Join the room to start the live voice conversation with the assistant.
        </p>

        <div className="mt-6 rounded-2xl border border-border bg-muted/40 p-4 text-left">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Room
          </p>
          <p className="mt-1 break-all text-sm text-card-foreground">
            {callId}
          </p>
        </div>

        <div className="mt-6 flex justify-center">
          <Button
            type="button"
            onClick={onJoin}
            disabled={isJoining}
            className="min-w-36 shadow-sm"
          >
            {isJoining ? (
              <LoaderIcon className="mr-2 size-4 animate-spin" />
            ) : null}
            {isJoining ? "Joining..." : "Join meeting"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function CallActive({
  meetingName,
  onLeave,
  callState,
}: {
  meetingName: string;
  onLeave: () => void | Promise<void>;
  callState: CallingState;
}) {
  const statusLabel =
    callState === CallingState.RECONNECTING
      ? "Reconnecting..."
      : callState === CallingState.JOINING
        ? "Joining..."
        : "Connected";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-muted/60 p-4">
        <p className="text-sm font-medium text-muted-foreground">Meeting</p>
        <p className="mt-1 text-lg font-semibold text-card-foreground">
          {meetingName}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {statusLabel}. The assistant is in the room and ready to respond.
        </p>
      </div>

      <div className="rounded-3xl border border-border bg-card p-3 shadow-sm">
        <SpeakerLayout
          participantsBarPosition="right"
          participantsBarLimit={3}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/60 p-3">
        <p className="text-sm text-muted-foreground">
          Use the button to leave the meeting and stop the assistant.
        </p>
        <Button type="button" variant="destructive" onClick={onLeave}>
          Leave meeting
        </Button>
      </div>
    </div>
  );
}

function CallEnded({
  session,
}: {
  session: any;
}) {
  const [showTab, setShowTab] = useState<"video" | "summary">("video");

  const sessionDuration = useMemo(() => {
    if (!session?._creationTime) return null;
    const createdAt = session._creationTime;
    const now = Date.now();
    const durationMs = now - createdAt;
    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  }, [session?._creationTime]);

  console.log("CallEnded session:", session);
  console.log("streamTranscriptSummary:", session?.streamTranscriptSummary);
  console.log("streamTranscriptSummary trimmed:", session?.streamTranscriptSummary?.trim());
  console.log("streamTranscriptText:", session?.streamTranscriptText);
  console.log("streamTranscriptText trimmed:", session?.streamTranscriptText?.trim());
  console.log("Will show summary?", session?.streamTranscriptSummary && session?.streamTranscriptSummary.trim());

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-muted/60 p-4">
        <p className="text-sm font-medium text-muted-foreground">
          Meeting ended
        </p>
        <p className="mt-1 text-lg font-semibold text-card-foreground">
          Session Complete
        </p>
        {sessionDuration && (
          <p className="mt-2 text-sm text-muted-foreground">
            Duration: <span className="font-medium text-card-foreground">{sessionDuration}</span>
          </p>
        )}
        <p className="mt-2 text-sm text-muted-foreground">
          Review your recording and summary below.
        </p>
      </div>

      <div className="rounded-3xl border border-border bg-card p-3 shadow-sm">
        <div className="flex gap-2 border-b border-border pb-3">
          <button
            onClick={() => setShowTab("video")}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
              showTab === "video"
                ? "bg-muted text-card-foreground"
                : "text-muted-foreground hover:bg-muted/50"
            }`}
          >
            Recording
          </button>
          <button
            onClick={() => setShowTab("summary")}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
              showTab === "summary"
                ? "bg-muted text-card-foreground"
                : "text-muted-foreground hover:bg-muted/50"
            }`}
          >
            Summary
          </button>
        </div>

        <div className="mt-4">
          {showTab === "video" ? (
            <div className="space-y-4">
              {session.streamRecordingUrl ? (
                <>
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
                    Download recording
                  </a>
                  {session.streamRecordingFilename ? (
                    <p className="text-xs text-muted-foreground">
                      {session.streamRecordingFilename}
                    </p>
                  ) : null}
                </>
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  The recording will appear here once Stream emits the
                  recording-ready webhook.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {session.streamTranscriptSummary && session.streamTranscriptSummary.trim() ? (
                <div className="max-h-96 overflow-y-auto rounded-2xl border border-border bg-muted/70 p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-card-foreground">
                    {session.streamTranscriptSummary}
                  </p>
                </div>
              ) : session.streamTranscriptText && session.streamTranscriptText.trim() ? (
                <div className="max-h-96 overflow-y-auto rounded-2xl border border-border bg-muted/70 p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-card-foreground">
                    {session.streamTranscriptText}
                  </p>
                </div>
              ) : session.streamTranscriptUrl ? (
                <a
                  href={session.streamTranscriptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex rounded-full border border-border bg-muted px-4 py-2 text-sm font-medium text-card-foreground transition hover:bg-muted/80"
                >
                  Open transcript file
                </a>
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  The summary will appear here once Stream finishes processing
                  the call.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/60 p-3"> */}
      {/*   <p className="text-sm text-muted-foreground"> */}
      {/*     You can rejoin the same room if you want to continue the voice session. */}
      {/*   </p> */}
      {/*   <Button type="button" variant="outline" onClick={onRejoin}> */}
      {/*     Rejoin meeting */}
      {/*   </Button> */}
      {/* </div> */}
    </div>
  );
}

function SessionRoute() {
  const { id } = Route.useParams();
  const session = useQuery(api.tasks.getSession, {
    sessionId: id as Id<"sessions">,
  });
  const prepareSessionFn = useServerFn(prepareStreamVoiceSession);
  const startAssistantFn = useServerFn(startStreamVoiceAssistant);
  const stopAssistantFn = useServerFn(stopStreamVoiceAssistant);

  const [visitor, setVisitor] = useState<VisitorProfile | null>(null);
  const [credentials, setCredentials] = useState<StreamCredentials | null>(
    null,
  );
  const [client, setClient] = useState<StreamVideoClient | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [webhookTestMessage, setWebhookTestMessage] = useState<string | null>(
    null,
  );
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [stage, setStage] = useState<SessionStage>("lobby");
  const assistantStartedRef = useRef(false);
  const isLeavingRef = useRef(false);
  const callRef = useRef<Call | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(VISITOR_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as VisitorProfile;
        if (parsed.id && parsed.name) {
          setVisitor(parsed);
          return;
        }
      } catch {
        // Fall through and generate a new profile.
      }
    }

    const id = `visitor-${crypto.randomUUID().slice(0, 8)}`;
    const profile: VisitorProfile = { id, name: "Guest" };
    window.localStorage.setItem(VISITOR_KEY, JSON.stringify(profile));
    setVisitor(profile);
  }, []);

  useEffect(() => {
    if (!session || !visitor) {
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const result = (await prepareSessionFn({
          data: {
            sessionId: id,
            userId: visitor.id,
          },
        })) as StreamCredentials;

        if (!cancelled) {
          setCredentials(result);
        }
      } catch (error) {
        if (!cancelled) {
          setJoinError(
            error instanceof Error
              ? error.message
              : "Failed to prepare Stream session.",
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    id,
    prepareSessionFn,
    session?._id,
    session?.sessionName,
    session?.prompt,
    session?.extractedContent,
    visitor?.id,
    visitor?.name,
  ]);

  useEffect(() => {
    if (!credentials) {
      return;
    }

    let cancelled = false;
    let nextClient: StreamVideoClient | null = null;

    try {
      nextClient = StreamVideoClient.getOrCreateInstance({
        apiKey: credentials.apiKey,
        user: {
          id: credentials.userId,
          name: visitor?.name ?? "Guest",
        },
        token: credentials.token,
      });

      if (!cancelled) {
        setClient(nextClient);
      }
    } catch (error) {
      if (!cancelled) {
        setJoinError(
          error instanceof Error
            ? error.message
            : "Failed to initialize the Stream client.",
        );
      }
    }

    return () => {
      cancelled = true;
      if (nextClient) {
        void nextClient.disconnectUser();
      }
      setClient(null);
    };
  }, [credentials, visitor?.name]);

  const call = useMemo(() => {
    if (!client || !credentials) {
      return null;
    }

    return client.call(credentials.callType, credentials.callId);
  }, [client, credentials]);

  useEffect(() => {
    callRef.current = call;
  }, [call]);

  useEffect(() => {
    // If session already has recording or transcript, it means the session is finished
    if (
      session &&
      (session.streamRecordingUrl || session.streamTranscriptText) &&
      stage === "lobby"
    ) {
      setStage("ended");
    }
  }, [session, stage]);

  const handleJoin = async () => {
    if (!call) {
      setJoinError("Call is not ready yet.");
      return;
    }

    const state = call.state.callingState;
    if (state === CallingState.JOINING || state === CallingState.RECONNECTING) {
      setStage("call");
      return;
    }

    if (state === CallingState.JOINED) {
      setStage("call");
      try {
        if (!assistantStartedRef.current) {
          await startAssistantFn({
            data: { sessionId: id },
          });
          assistantStartedRef.current = true;
        }
      } catch (error) {
        setJoinError(
          error instanceof Error
            ? error.message
            : "Failed to start the assistant.",
        );
      }
      return;
    }

    setIsJoining(true);
    setJoinError(null);

    try {
      await call.getOrCreate();
      await call.join();
      
      // Enable camera and microphone
      await call.camera.enable();
      await call.microphone.enable();
      
      setStage("call");

      if (!assistantStartedRef.current) {
        await startAssistantFn({
          data: { sessionId: id },
        });
        assistantStartedRef.current = true;
      }
    } catch (error) {
      setStage("lobby");
      setJoinError(
        error instanceof Error ? error.message : "Failed to join the call.",
      );
    } finally {
      setIsJoining(false);
    }
  };

  const handleLeave = async () => {
    if (!call) {
      return;
    }

    if (isLeavingRef.current) {
      return;
    }

    isLeavingRef.current = true;
    setStage("ended");
    assistantStartedRef.current = false;

    try {
      await call.leave();
    } catch {
      // Ignore leave errors during teardown.
    } finally {
      await stopAssistantFn({ data: { sessionId: id } }).catch(() => {});
      isLeavingRef.current = false;
    }
  };

  const handleTestWebhook = async () => {
    if (!session) {
      setWebhookTestMessage("Session is not loaded yet.");
      return;
    }

    const callCid =
      session.streamCallCid ||
      (credentials ? `${credentials.callType}:${credentials.callId}` : null);

    if (!callCid) {
      setWebhookTestMessage("Stream call is not ready yet.");
      return;
    }

    setIsTestingWebhook(true);
    setWebhookTestMessage(null);

    try {
      const response = await fetch("/api/webhook/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callCid }),
      });

      if (!response.ok) {
        const error = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(error?.error || "Failed to trigger test webhook.");
      }

      setStage("ended");
      setWebhookTestMessage("Test webhook saved recording and transcript data.");
    } catch (error) {
      setWebhookTestMessage(
        error instanceof Error
          ? error.message
          : "Failed to trigger test webhook.",
      );
    } finally {
      setIsTestingWebhook(false);
    }
  };

  useEffect(() => {
    return () => {
      const currentCall = callRef.current;
      if (currentCall) {
        void currentCall.leave().catch(() => {});
      }

      if (assistantStartedRef.current) {
        assistantStartedRef.current = false;
        void stopAssistantFn({ data: { sessionId: id } }).catch(() => {});
      }
    };
  }, [id, stopAssistantFn]);

  if (session === undefined) {
    return (
      <main className="px-4 py-12 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-5xl rounded-3xl border border-border bg-card p-8 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">
            Voice session
          </p>
          <h1 className="mt-2 text-3xl font-bold text-card-foreground">
            Loading session...
          </h1>
        </section>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="px-4 py-12 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-5xl rounded-3xl border border-border bg-card p-8 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">
            Voice session
          </p>
          <h1 className="mt-2 text-3xl font-bold text-card-foreground">
            Session not found
          </h1>
        </section>
      </main>
    );
  }

  return (
    <main className="relative overflow-hidden px-4 py-10 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(16,185,129,0.14),_transparent_28%),linear-gradient(to_bottom,_rgba(2,6,23,0.02),_transparent_55%)]" />

      <section className="mx-auto grid w-full">
        <div className="rounded-3xl bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6">
          <div className="flex flex-col gap-3 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center">
              {/* <span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"> */}
              {/*   {stage === "call" */}
              {/*     ? "Connected" */}
              {/*     : isJoining */}
              {/*       ? "Joining..." */}
              {/*       : stage === "ended" */}
              {/*         ? "Ended" */}
              {/*         : "Idle"} */}
              {/* </span> */}
              <span className="rounded-full  bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {visitor?.name ?? "Guest"}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleTestWebhook}
              disabled={isTestingWebhook || !session.streamCallCid}
            >
              {isTestingWebhook ? (
                <LoaderIcon className="mr-2 size-4 animate-spin" />
              ) : null}
              {isTestingWebhook ? "Testing webhook..." : "Test webhook"}
            </Button>
          </div>

          <div className="mt-5 space-y-4">
            {joinError ? (
              <div className="rounded-2xl bg-destructive/5 p-4 text-sm text-destructive">
                {joinError}
              </div>
            ) : null}
            {webhookTestMessage ? (
              <div className="rounded-2xl border border-border bg-muted/60 p-4 text-sm text-muted-foreground">
                {webhookTestMessage}
              </div>
            ) : null}

            <div className="rounded-3xl p-4">
              {client && credentials ? (
                <StreamTheme className="h-full">
                  <StreamVideo client={client}>
                    <StreamCall call={call!}>
                      {stage === "call" ? (
                        <CallActive
                          meetingName={session.sessionName}
                          onLeave={handleLeave}
                          callState={
                            call?.state.callingState ?? CallingState.IDLE
                          }
                        />
                      ) : stage === "ended" ? (
                        <CallEnded
                          session={session}
                        />
                      ) : (
                        <CallLobby
                          meetingName={session.sessionName}
                          callId={credentials.callId}
                          isJoining={isJoining}
                          onJoin={handleJoin}
                        />
                      )}
                    </StreamCall>
                  </StreamVideo>
                </StreamTheme>
              ) : (
                <div className="grid min-h-[420px] place-items-center rounded-2xl bg-muted/20 p-6 text-center">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Preparing room
                    </p>
                    <h2 className="mt-2 text-xl font-semibold text-card-foreground">
                      Setting up Stream voice chat
                    </h2>
                    <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                      We are creating your call credentials and attaching the
                      OpenAI assistant.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* <aside className="space-y-6"> */}
        {/*   <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6"> */}
        {/*     <p className="text-sm font-medium text-muted-foreground">Context</p> */}
        {/*     <h2 className="mt-1 text-xl font-semibold text-card-foreground"> */}
        {/*       Prompt */}
        {/*     </h2> */}
        {/*     <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground"> */}
        {/*       {session.prompt} */}
        {/*     </p> */}
        {/*   </section> */}
        {/**/}
        {/*   <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6"> */}
        {/*     <p className="text-sm font-medium text-muted-foreground"> */}
        {/*       Reference text */}
        {/*     </p> */}
        {/*     <h2 className="mt-1 text-xl font-semibold text-card-foreground"> */}
        {/*       Extracted PDF */}
        {/*     </h2> */}
        {/*     <div className="mt-3 max-h-80 overflow-y-auto rounded-2xl border border-border bg-muted/70 p-4"> */}
        {/*       <p className="whitespace-pre-wrap text-sm leading-6 text-card-foreground"> */}
        {/*         {session.extractedContent || "No extracted text yet."} */}
        {/*       </p> */}
        {/*     </div> */}
        {/*   </section> */}
        {/**/}
        {/*   <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6"> */}
        {/*     <p className="text-sm font-medium text-muted-foreground">Flow</p> */}
        {/*     <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground"> */}
        {/*       <li>1. You join the Stream voice room.</li> */}
        {/*       <li>2. The OpenAI assistant joins the same room.</li> */}
        {/*       <li> */}
        {/*         3. The assistant uses the session prompt and extracted PDF as */}
        {/*         context. */}
        {/*       </li> */}
        {/*       <li> */}
        {/*         4. Stream transcription captures the conversation for later */}
        {/*         review. */}
        {/*       </li> */}
        {/*     </ul> */}
        {/*   </section> */}
        {/**/}
        {/*   <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6"> */}
        {/*     <p className="text-sm font-medium text-muted-foreground"> */}
        {/*       Saved room */}
        {/*     </p> */}
        {/*     <h2 className="mt-1 text-xl font-semibold text-card-foreground"> */}
        {/*       Stream call ID */}
        {/*     </h2> */}
        {/*     <p className="mt-3 break-all rounded-2xl border border-border bg-muted/70 p-4 text-sm leading-6 text-card-foreground"> */}
        {/*       {session.streamCallCid || */}
        {/*         session.streamCallId || */}
        {/*         "No Stream call saved yet."} */}
        {/*     </p> */}
        {/*     <p className="mt-2 text-sm leading-6 text-muted-foreground"> */}
        {/*       This is the persisted room identifier you can use to reconnect to */}
        {/*       the same live Stream call. */}
        {/*     </p> */}
        {/*   </section> */}
        {/**/}
        {/*   <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6"> */}
        {/*     <p className="text-sm font-medium text-muted-foreground"> */}
        {/*       Recording */}
        {/*     </p> */}
        {/*     <h2 className="mt-1 text-xl font-semibold text-card-foreground"> */}
        {/*       Saved video */}
        {/*     </h2> */}
        {/*     <p className="mt-2 text-sm leading-6 text-muted-foreground"> */}
        {/*       Status: {session.streamRecordingStatus || "pending"} */}
        {/*     </p> */}
        {/*     {session.streamRecordingUrl ? ( */}
        {/*       <div className="mt-4 space-y-3"> */}
        {/*         <video */}
        {/*           className="w-full rounded-2xl border border-border bg-black" */}
        {/*           controls */}
        {/*           src={session.streamRecordingUrl} */}
        {/*         /> */}
        {/*         <a */}
        {/*           href={session.streamRecordingUrl} */}
        {/*           target="_blank" */}
        {/*           rel="noreferrer" */}
        {/*           className="inline-flex rounded-full border border-border bg-muted px-4 py-2 text-sm font-medium text-card-foreground transition hover:bg-muted/80" */}
        {/*         > */}
        {/*           Open recording */}
        {/*         </a> */}
        {/*         {session.streamRecordingFilename ? ( */}
        {/*           <p className="text-xs text-muted-foreground"> */}
        {/*             {session.streamRecordingFilename} */}
        {/*           </p> */}
        {/*         ) : null} */}
        {/*       </div> */}
        {/*     ) : ( */}
        {/*       <p className="mt-3 text-sm leading-6 text-muted-foreground"> */}
        {/*         The recording will appear here once Stream emits the */}
        {/*         recording-ready webhook. */}
        {/*       </p> */}
        {/*     )} */}
        {/*   </section> */}
        {/**/}
        {/*   <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6"> */}
        {/*     <p className="text-sm font-medium text-muted-foreground"> */}
        {/*       Transcript */}
        {/*     </p> */}
        {/*     <h2 className="mt-1 text-xl font-semibold text-card-foreground"> */}
        {/*       AI conversation */}
        {/*     </h2> */}
        {/*     <p className="mt-2 text-sm leading-6 text-muted-foreground"> */}
        {/*       Status: {session.streamTranscriptStatus || "pending"} */}
        {/*     </p> */}
        {/*     {session.streamTranscriptUrl ? ( */}
        {/*       <div className="mt-4 space-y-3"> */}
        {/*         <a */}
        {/*           href={session.streamTranscriptUrl} */}
        {/*           target="_blank" */}
        {/*           rel="noreferrer" */}
        {/*           className="inline-flex rounded-full border border-border bg-muted px-4 py-2 text-sm font-medium text-card-foreground transition hover:bg-muted/80" */}
        {/*         > */}
        {/*           Open transcript file */}
        {/*         </a> */}
        {/*       </div> */}
        {/*     ) : null} */}
        {/*     {session.streamTranscriptText ? ( */}
        {/*       <div className="mt-4 max-h-80 overflow-y-auto rounded-2xl border border-border bg-muted/70 p-4"> */}
        {/*         <p className="whitespace-pre-wrap text-sm leading-6 text-card-foreground"> */}
        {/*           {session.streamTranscriptText} */}
        {/*         </p> */}
        {/*       </div> */}
        {/*     ) : ( */}
        {/*       <p className="mt-3 text-sm leading-6 text-muted-foreground"> */}
        {/*         The transcript will appear here once Stream finishes processing */}
        {/*         the call. */}
        {/*       </p> */}
        {/*     )} */}
        {/*   </section> */}
        {/* </aside> */}
      </section>
    </main>
  );
}
