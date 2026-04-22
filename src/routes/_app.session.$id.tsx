import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_app/session/$id")({
  component: SessionRoute,
})

function SessionRoute() {
  const { id } = Route.useParams()

  return (
    <main className="px-4 py-12 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-4xl rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <p className="text-sm font-medium text-muted-foreground">Session</p>
        <h1 className="mt-2 text-3xl font-bold text-card-foreground sm:text-4xl">
          Session details
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Session id: <span className="font-medium text-card-foreground">{id}</span>
        </p>
      </section>
    </main>
  )
}
