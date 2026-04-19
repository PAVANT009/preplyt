import { createFileRoute } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import CreateOptions from '#/components/dashboard/Createptions'
import Previous from '#/components/dashboard/Previous'
import {
 
  SidebarInset,
 
  SidebarProvider,
  SidebarTrigger,
} from '#/components/ui/sidebar'
import { TooltipProvider } from '#/components/ui/tooltip'
import ThemeToggle from '#/components/ThemeToggle'
import { SidebarMain } from '#/components/Sidebar'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'

export const Route = createFileRoute('/')({ component: App })

function App() {
    const { data } = useSuspenseQuery(convexQuery(api.tasks.get, {}));
  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen>
        <SidebarMain/>
        <SidebarInset>
          <div className="flex min-h-svh flex-col">
            <header className="flex items-center justify-between gap-3 border-b border-border bg-background/80 px-4 py-3 backdrop-blur">
              <div className="flex items-center gap-3">
                <SidebarTrigger />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Dashboard
                  </p>
                  <h1 className="text-lg font-semibold text-card-foreground">
                    Overview
                  </h1>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle />
              </div>
            </header>

            <main className="flex-1 px-4 py-4 sm:px-6 lg:px-8">
              <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
                <section className="rounded-2xl border border-border bg-card/80 p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Welcome back</p>
                      <h2 className="text-2xl font-semibold text-card-foreground">
                        Your interview workspace
                      </h2>
                    </div>
                    <ChevronRight className="size-5 text-muted-foreground" />
                  </div>
                </section>

                <div>
                  <div className="space-y-6">
                    <CreateOptions />
                  </div>
                  <div id="previous">
                    <Previous />
                  </div>
                   <div>
                  {data.map(({ _id, text }) => (
                    <div key={_id}>{text}</div>
                  ))}
                </div>
                </div>
              </div>
            </main>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
