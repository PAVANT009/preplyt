import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { SidebarMain } from "#/components/Sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "#/components/ui/sidebar";
import { TooltipProvider } from "#/components/ui/tooltip";
import { Button } from "#/components/ui/button";
import { SignOutButton } from "@clerk/tanstack-react-start";
import { auth } from "@clerk/tanstack-react-start/server";
import { createServerFn } from "@tanstack/react-start";

const requireAuth = createServerFn({ method: "GET" }).handler(async () => {
  const { isAuthenticated } = await auth();

  if (!isAuthenticated) {
    throw redirect({
      to: "/signin",
    });
  }

  return null;
});

export const Route = createFileRoute("/_app")({
  beforeLoad: async () => await requireAuth(),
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
              <SignOutButton redirectUrl="/signin">
                <Button type="button" variant="outline">
                  Sign out
                </Button>
              </SignOutButton>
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
