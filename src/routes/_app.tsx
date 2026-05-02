import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SidebarMain } from "#/components/Sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "#/components/ui/sidebar";
import { TooltipProvider } from "#/components/ui/tooltip";
import ThemeToggle from "#/components/ThemeToggle";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen>
        <SidebarMain />
        <SidebarInset>
          <div className="flex min-h-svh/90 flex-col">
            <header className="flex items-center justify-between gap-3 rounded-2xl bg-background/80 px-4 py-3 backdrop-blur">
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
              {/* <div className="flex items-center gap-2"> */}
              {/*   <ThemeToggle /> */}
              {/* </div> */}
            </header>
            <main className="flex-1">
              <Outlet />
            </main>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
