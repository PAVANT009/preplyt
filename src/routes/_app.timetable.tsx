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
      sessions.map((session) => {
        const start = new Date(session._creationTime)
        start.setHours(0, 0, 0, 0)

        const end = new Date(start)
        end.setDate(end.getDate() + 1)

        return {
          id: session._id,
          title: session.sessionName,
          start,
          end,
          allDay: true,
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
      <section className="mx-auto grid max-w-7xl ">
        <div className="rounded-3xl shadow-sm backdrop-blur sm:p-6">       
          <div className="mt-3 rounded-3xl shadow-sm">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "dayGridMonth,dayGridWeek",
              }}
              height="auto"
              dayMaxEventRows={2}
              moreLinkClick="popover"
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
              eventOrder="title"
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

      </section>
    </main>
  )
}
