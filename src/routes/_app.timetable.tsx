import { useMemo } from "react"
import { useSuspenseQuery } from "@tanstack/react-query"
import { convexQuery } from "@convex-dev/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/daygrid"
import interactionPlugin from "@fullcalendar/interaction"
import type { EventClickArg, EventInput } from "@fullcalendar/core"
import { CalendarDays, Clock, Layers3, PlayCircle } from "lucide-react"

import { api } from "convex/_generated/api"

export const Route = createFileRoute("/_app/timetable")({
  component: TimetableRoute,
})

function formatDateTime(createdTime: number) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(createdTime)
}

function formatRelativeTime(createdTime: number) {
  const deltaMs = Date.now() - createdTime
  const deltaDays = Math.floor(deltaMs / (1000 * 60 * 60 * 24))

  if (deltaDays <= 0) {
    const deltaHours = Math.floor(deltaMs / (1000 * 60 * 60))
    if (deltaHours <= 0) {
      const deltaMinutes = Math.floor(deltaMs / (1000 * 60))
      return `${Math.max(deltaMinutes, 1)}m ago`
    }
    return `${deltaHours}h ago`
  }

  if (deltaDays === 1) {
    return "1 day ago"
  }

  return `${deltaDays} days ago`
}

function TimetableRoute() {
  const navigate = useNavigate()
  const { data: sessions } = useSuspenseQuery(convexQuery(api.tasks.get, {}))

  const events = useMemo<EventInput[]>(
    () =>
      sessions.map((session, index) => {
        const baseDate = new Date(session._creationTime)
        const start = new Date(baseDate)
        start.setDate(start.getDate() + index)

        const end = new Date(start)
        end.setHours(end.getHours() + 1)

        return {
          id: session._id,
          title: session.sessionName,
          start,
          end,
          allDay: false,
          extendedProps: {
            prompt: session.prompt,
            status: session.status || "pending",
            transcriptStatus: session.streamTranscriptStatus || "pending",
            recordingStatus: session.streamRecordingStatus || "pending",
            relativeTime: formatRelativeTime(session._creationTime),
            createdAt: formatDateTime(session._creationTime),
            transcriptPreview: session.streamTranscriptText?.trim()
              ? session.streamTranscriptText.trim().split(/\r?\n/)[0]
              : "Transcript pending",
          },
        }
      }),
    [sessions],
  )

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <section className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Timetable</p>
              <h1 className="mt-1 text-3xl font-semibold text-card-foreground">
                Session calendar
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Sessions loaded from Convex and placed on a calendar view.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-2 text-xs font-medium text-muted-foreground">
              <Layers3 className="size-4" />
              {sessions.length} sessions
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-border bg-background p-3 shadow-sm">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "dayGridMonth,dayGridWeek",
              }}
              height="auto"
              dayMaxEventRows={3}
              events={events}
              eventClick={(info: EventClickArg) => {
                const sessionId = info.event.id
                if (sessionId) {
                  navigate({
                    to: "/session/$id",
                    params: { id: sessionId },
                  })
                }
              }}
              eventContent={(arg) => {
                const status = String(arg.event.extendedProps.status || "pending")
                const badgeColor =
                  status === "completed"
                    ? "bg-emerald-500/10 text-emerald-700"
                    : status === "failed"
                      ? "bg-rose-500/10 text-rose-700"
                      : status === "processing"
                        ? "bg-sky-500/10 text-sky-700"
                        : "bg-amber-500/10 text-amber-700"

                return (
                  <div className="rounded-lg border border-border bg-card px-2 py-1.5 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-card-foreground">
                          {arg.event.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {String(arg.event.extendedProps.createdAt || "")}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${badgeColor}`}>
                        {status}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Clock className="size-3.5" />
                      {String(arg.event.extendedProps.relativeTime || "")}
                    </div>
                  </div>
                )
              }}
            />
          </div>
        </div>

        <aside className="space-y-4">
          <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6">
            <p className="text-sm font-medium text-muted-foreground">Overview</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <div className="rounded-2xl border border-border bg-muted/40 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <PlayCircle className="size-4" />
                  Latest session
                </p>
                <p className="mt-1 text-sm font-semibold text-card-foreground">
                  {sessions[0]?.sessionName || "No sessions yet"}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-muted/40 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <CalendarDays className="size-4" />
                  Calendar view
                </p>
                <p className="mt-1 text-sm font-semibold text-card-foreground">
                  Month-first planning
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-muted/40 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Clock className="size-4" />
                  Transcript
                </p>
                <p className="mt-1 text-sm font-semibold text-card-foreground">
                  Stored on completed sessions
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6">
            <p className="text-sm font-medium text-muted-foreground">How it works</p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
              <li>1. Sessions are pulled from Convex.</li>
              <li>2. Each session is rendered as a calendar event.</li>
              <li>3. Clicking an event opens the meeting page.</li>
              <li>4. Transcript and recording data stay with the session.</li>
            </ul>
          </section>
        </aside>
      </section>
    </main>
  )
}
