import { useMemo, useState } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { useSuspenseQuery } from "@tanstack/react-query"
import { convexQuery } from "@convex-dev/react-query"
import { ArrowRight, CalendarDays, Clock3, Search } from "lucide-react"

import { api } from "convex/_generated/api"
import { Badge } from "#/components/ui/badge"
import { Button } from "#/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table"
import { Input } from "#/components/ui/input"

type SessionStatus = "all" | "pending" | "processing" | "completed" | "failed"

const statusOptions: SessionStatus[] = [
  "all",
  "pending",
  "processing",
  "completed",
  "failed",
]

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

function previewText(text: string, maxLength = 96) {
  const normalized = text.replace(/\s+/g, " ").trim()
  if (normalized.length <= maxLength) {
    return normalized
  }

  return `${normalized.slice(0, maxLength - 1).trim()}…`
}

function statusBadge(status: string) {
  switch (status) {
    case "completed":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
    case "processing":
      return "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300"
    case "failed":
      return "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"
    default:
      return "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"
  }
}

function transcriptBadge(status?: string) {
  if (status === "ready") {
    return "Ready"
  }

  if (status === "recording") {
    return "Recording"
  }

  if (status === "failed") {
    return "Failed"
  }

  return "Pending"
}

function recordingBadge(status?: string) {
  if (status === "ready") {
    return "Ready"
  }

  if (status === "recording") {
    return "Recording"
  }

  if (status === "failed") {
    return "Failed"
  }

  return "Pending"
}

export const Route = createFileRoute("/_app/all-interviews")({
  component: AllInterviewsRoute,
})

function AllInterviewsRoute() {
  const { data: sessions } = useSuspenseQuery(convexQuery(api.tasks.get, {}))
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<SessionStatus>("all")

  const filteredSessions = useMemo(() => {
    const query = search.trim().toLowerCase()

    return sessions.filter((session) => {
      const sessionStatus = session.status || "pending"
      const matchesStatus = status === "all" || sessionStatus === status
      const matchesSearch =
        !query ||
        session.sessionName.toLowerCase().includes(query) ||
        session.prompt.toLowerCase().includes(query) ||
        (session.extractedContent || "").toLowerCase().includes(query) ||
        (session.streamTranscriptText || "").toLowerCase().includes(query)

      return matchesStatus && matchesSearch
    })
  }, [search, sessions, status])

  const stats = useMemo(() => {
    const total = sessions.length
    const completed = sessions.filter((session) => session.status === "completed").length
    const processing = sessions.filter((session) => session.status === "processing").length
    const failed = sessions.filter((session) => session.status === "failed").length

    return { total, completed, processing, failed }
  }, [sessions])

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <div className="rounded-3xl border border-border bg-card/90 p-5 shadow-sm backdrop-blur sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Interview history</p>
              <h1 className="text-3xl font-bold tracking-tight text-card-foreground sm:text-4xl">
                All interviews
              </h1>
              <p className="text-sm leading-6 text-muted-foreground">
                Track every mock interview session, review transcript and recording state, and jump back into the sessions that need follow-up.
              </p>
            </div>

            <Button asChild className="w-fit">
              <Link to="/dashboard/create-interview">
                Create interview
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-border bg-background/80 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Total
              </p>
              <p className="mt-2 text-2xl font-semibold text-card-foreground">{stats.total}</p>
            </div>
            <div className="rounded-2xl border border-border bg-background/80 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Completed
              </p>
              <p className="mt-2 text-2xl font-semibold text-card-foreground">{stats.completed}</p>
            </div>
            <div className="rounded-2xl border border-border bg-background/80 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Processing
              </p>
              <p className="mt-2 text-2xl font-semibold text-card-foreground">{stats.processing}</p>
            </div>
            <div className="rounded-2xl border border-border bg-background/80 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Failed
              </p>
              <p className="mt-2 text-2xl font-semibold text-card-foreground">{stats.failed}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search interviews, prompts, transcript text..."
                className="pl-9"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {statusOptions.map((option) => (
                <Button
                  key={option}
                  type="button"
                  variant={status === option ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatus(option)}
                  className="capitalize"
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card/90 shadow-sm backdrop-blur">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[240px]">Interview</TableHead>
                <TableHead>Prompt</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Transcript</TableHead>
                <TableHead>Recording</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSessions.length > 0 ? (
                filteredSessions.map((session) => {
                  const sessionStatus = session.status || "pending"
                  const transcriptStatus = session.streamTranscriptStatus
                  const recordingStatus = session.streamRecordingStatus

                  return (
                    <TableRow key={session._id}>
                      <TableCell className="max-w-[240px]">
                        <div className="space-y-1">
                          <p className="truncate font-medium text-card-foreground">
                            {session.sessionName}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {formatRelativeTime(session._creationTime)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[360px]">
                        <p className="truncate text-sm text-muted-foreground">
                          {previewText(session.prompt, 120)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusBadge(sessionStatus)}>
                          {sessionStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{transcriptBadge(transcriptStatus)}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{recordingBadge(recordingStatus)}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <CalendarDays className="size-3.5" />
                            <span>{formatDateTime(session._creationTime)}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock3 className="size-3.5" />
                            <span>{formatRelativeTime(session._creationTime)}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="outline" size="sm">
                          <Link to="/session/$id" params={{ id: session._id }}>
                            Open
                            <ArrowRight className="size-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="py-16 text-center">
                    <div className="mx-auto max-w-md space-y-2">
                      <p className="text-base font-medium text-card-foreground">
                        No interviews found
                      </p>
                      <p className="text-sm leading-6 text-muted-foreground">
                        Try a different search term or status filter, or create a new interview to start filling this page.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </main>
  )
}
