import { CalendarDays, Clock, Copy, ListChecks, MoveRight, Plus } from "lucide-react"
import { useNavigate } from "@tanstack/react-router"

import profile from "/logo192.png?url"

type PreviousSession = {
  id: string
  title: string
  relativeTime: string
  date: string
  duration: string
  questions: number
  lastQuestion: string
  status: "completed" | "reviewed" | "draft"
}

const previousSessions: PreviousSession[] = [
  {
    id: "full-stack-developer",
    title: "Full Stack Developer",
    relativeTime: "3 days ago",
    date: "07 Jan 2026",
    duration: "15m",
    questions: 6,
    lastQuestion: "Explain your approach to state management in large React apps.",
    status: "completed",
  },
  {
    id: "frontend-practice",
    title: "Frontend Practice",
    relativeTime: "5 days ago",
    date: "05 Jan 2026",
    duration: "22m",
    questions: 8,
    lastQuestion: "How do you balance reusability with readability in UI components?",
    status: "reviewed",
  },
  {
    id: "system-design",
    title: "System Design Review",
    relativeTime: "1 week ago",
    date: "29 Dec 2025",
    duration: "18m",
    questions: 5,
    lastQuestion: "How would you scale the voice session pipeline for concurrent users?",
    status: "draft",
  },
]

const statusStyles: Record<PreviousSession["status"], string> = {
  completed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  reviewed: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  draft: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
}

export default function Previous() {
  const navigate = useNavigate()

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

        <button className="inline-flex items-center justify-center gap-1 rounded-md border border-border bg-foreground px-3 py-2 text-sm font-semibold text-background shadow-sm transition hover:opacity-90">
          <Plus className="size-4" />
          Create New Session
        </button>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {previousSessions.map((session) => (
          <article
            key={session.id}
            className="group rounded-3xl border border-border bg-card/85 p-4 shadow-sm backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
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
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${statusStyles[session.status]}`}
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
                <p className="mt-1 text-sm font-semibold text-card-foreground">{session.duration}</p>
              </div>

              <div className="rounded-2xl border border-border bg-muted/40 px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <ListChecks className="size-4" />
                  Questions
                </p>
                <p className="mt-1 text-sm font-semibold text-card-foreground">{session.questions}</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-border bg-muted/30 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Last question
              </p>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-card-foreground">
                {session.lastQuestion}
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
  )
}
