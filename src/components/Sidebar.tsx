import { CalendarDays, Home, LayoutDashboard, Settings, SidebarIcon } from "lucide-react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarSeparator } from "./ui/sidebar";
import { Link } from "@tanstack/react-router";

export const SidebarMain = () => (
    <Sidebar collapsible="icon" variant="inset">
        <SidebarHeader className="gap-3 p-4">
          <div className="flex items-center gap-3 rounded-2xl border border-sidebar-border bg-sidebar-accent/40 px-3 py-3">
            <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
              <SidebarIcon className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-sidebar-foreground">
                Trackify
              </p>
              <p className="truncate text-xs text-sidebar-foreground/65">
                Interview dashboard
              </p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarSeparator />

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Main</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive tooltip="Home">
                    <Link to="/Home" className="flex items-center gap-2">
                      <Home />
                      <span>Home</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="About">
                    <Link to="/about" className="flex items-center gap-2">
                      <LayoutDashboard />
                      <span>About</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Quick links</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Recent sessions">
                    <a href="#previous" className="flex items-center gap-2">
                      <CalendarDays />
                      <span>Recent sessions</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Settings">
                    <button type="button" className="flex items-center gap-2">
                      <Settings />
                      <span>Settings</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-4 group-data-[state=collapsed]:hidden">
          <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-3 text-xs text-sidebar-foreground/70">
            Press <span className="font-semibold">Ctrl/Cmd + B</span> to toggle
            the sidebar.
          </div>
        </SidebarFooter>
      </Sidebar>
)
