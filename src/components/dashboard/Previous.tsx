import { useMemo } from "react";
import { useQuery } from "convex/react";
import { useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  Clock,
  Copy,
  ListChecks,
  MoveRight,
  Plus,
} from "lucide-react";

import { api } from "convex/_generated/api";
import type { Doc } from "convex/_generated/dataModel";

import profile from "/logo192.png?url";

type SessionDoc = Doc<"sessions">;

function formatRelativeTime(createdTime: number) {
  const deltaMs = Date.now() - createdTime;
  const deltaDays = Math.floor(deltaMs / (1000 * 60 * 60 * 24));

  if (deltaDays <= 0) {
    const deltaHours = Math.floor(deltaMs / (1000 * 60 * 60));
    if (deltaHours <= 0) {
      const deltaMinutes = Math.floor(deltaMs / (1000 * 60));
      return `${Math.max(deltaMinutes, 1)}m ago`;
    }
    return `${deltaHours}h ago`;
  }

  if (deltaDays === 1) {
    return "1 day ago";
  }

  return `${deltaDays} days ago`;
}

function formatDate(createdTime: number) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(createdTime);
}

function formatDuration(session: SessionDoc) {
  const text = session.streamTranscriptText?.trim();
  if (!text) {
    return "Pending";
  }

  const minutes = Math.max(1, Math.round(text.split(/\s+/).length / 70));
  return `${minutes}m`;
}

function formatQuestions(session: SessionDoc) {
  const text = session.streamTranscriptText?.trim();
  if (!text) {
    return 0;
  }

  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean).length;
}

function transcriptPreview(session: SessionDoc) {
  const transcript = session.streamTranscriptText?.trim();
  if (transcript) {
    return transcript
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 2)
      .join(" ");
  }

  if (session.streamTranscriptStatus === "ready") {
    return "Transcript ready. Open the session to read the full conversation.";
  }

  return "Transcript pending. The AI conversation will appear here once Stream finishes processing.";
}

const statusStyles: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  processing: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  completed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  failed: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  ready: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  recording: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
};

export default function Previous() {
  const navigate = useNavigate();
  const sessions = useQuery(api.tasks.get);

  const cards = useMemo(() => {
    return (sessions ?? []).map((session) => {
      const createdAt = session._creationTime;
      return {
        id: session._id,
        title: session.sessionName,
        relativeTime: formatRelativeTime(createdAt),
        date: formatDate(createdAt),
        duration: formatDuration(session),
        questions: formatQuestions(session),
        preview: transcriptPreview(session),
        status: session.streamTranscriptStatus || session.status || "pending",
      };
    });
  }, [sessions]);

  return (
    <section className="mt-3">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-2xl text-transparent">
            Previous Created Sessions
          </p>
          <p className="mt-1 font-medium text-foreground/50">
            Quickly access your most recent interactions
          </p>
        </div>

        {/* <button className="inline-flex items-center justify-center gap-1 rounded-md border border-border bg-foreground px-3 py-2 text-sm font-semibold text-background shadow-sm transition hover:opacity-90"> */}
        {/*   <Plus className="size-4" /> */}
        {/*   Create New Session */}
        {/* </button> */}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((session) => (
          <article
            key={session.id}
            className="group rounded-2xl border border-border bg-card/85 p-4 shadow-sm backdrop-blur-sm hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <img
                  src={profile}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-2xl border border-border object-cover"
                />

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-base font-semibold text-card-foreground">
                      {session.title}
                    </h3>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                        statusStyles[session.status] || statusStyles.pending
                      }`}
                    >
                      {session.status}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                    <CalendarDays className="size-4 shrink-0" />
                    <span>{session.relativeTime}</span>
                    <span aria-hidden="true">•</span>
                    <span>{session.date}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border bg-muted/40 px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Clock className="size-4" />
                  Duration
                </p>
                <p className="mt-1 text-sm font-semibold text-card-foreground">
                  {session.duration}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-muted/40 px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <ListChecks className="size-4" />
                  Questions
                </p>
                <p className="mt-1 text-sm font-semibold text-card-foreground">
                  {session.questions}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-border bg-muted/30 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Transcript preview
              </p>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-card-foreground">
                {session.preview}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  navigate({
                    to: "/session/$id",
                    params: { id: session.id },
                  })
                }
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-border bg-foreground px-3 py-2 text-sm font-medium text-background shadow-sm transition hover:opacity-90"
              >
                Open
                <MoveRight className="size-4" />
              </button>

              <button
                type="button"
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-border bg-muted px-3 py-2 text-sm font-medium text-foreground/80 transition hover:bg-muted/80"
              >
                <Copy className="size-4" />
                Copy
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
