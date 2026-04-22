import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_app/dashboard/create-interview")({
  component: CreateInterviewRoute,
})

function CreateInterviewRoute() {
  return (
    <main className="px-4 py-12 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-4xl rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <p className="text-sm font-medium text-muted-foreground">Create interview</p>
        <h1 className="mt-2 text-3xl font-bold text-card-foreground sm:text-4xl">
          Create New Interview
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          This route is ready for the interview creation flow.
        </p>
      </section>
    </main>
  )
}
