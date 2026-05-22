import {
  Calendar,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  List,
  Settings,
  Briefcase,
  User,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "./ui/sidebar";
import { Link, useLocation } from "@tanstack/react-router";
import { useAuth } from "@clerk/tanstack-react-start";
import type { ReactNode } from "react";

export const SidebarMain = () => {
  const { userId, user } = useAuth();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="gap-3 p-4 group-data-[collapsible=icon]:p-1 group-data-[collapsible=icon]:mb-6">
        <div className="flex items-center gap-3 rounded-2xl border border-sidebar-border bg-sidebar-accent/40 px-3 py-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-1 group-data-[collapsible=icon]:py-1">
          <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Briefcase className="size-6" />
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-lg font-bold text-sidebar-foreground">
              Preplyt
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              <SidebarNavItem
                to="/"
                label="Dashboard"
                tooltip="Dashboard"
                icon={<LayoutDashboard />}
              />
              <SidebarNavItem
                to="/timetable"
                label="Schedule Interview"
                tooltip="Schedule Interview"
                icon={<Calendar />}
              />
              <SidebarNavItem
                to="/all-interviews"
                label="All Interviews"
                tooltip="All Interviews"
                icon={<List />}
                active={false}
              />
              <SidebarNavItem
                label="Billing"
                tooltip="Billing"
                icon={<CreditCard />}
                to="/billing"
              />
              <SidebarNavItem
                label="Settings"
                tooltip="Settings"
                icon={<Settings />}
                to="/settings"
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* <SidebarGroup> */}
        {/*   <SidebarGroupLabel>Recent</SidebarGroupLabel> */}
        {/*   <SidebarGroupContent> */}
        {/*     <SidebarMenu className="gap-2"> */}
        {/*       <SidebarNavItem */}
        {/*         href="#previous" */}
        {/*         label="Recent sessions" */}
        {/*         tooltip="Recent sessions" */}
        {/*         icon={<CalendarDays />} */}
        {/*       /> */}
        {/*     </SidebarMenu> */}
        {/*   </SidebarGroupContent> */}
        {/* </SidebarGroup> */}
      </SidebarContent>

      <SidebarFooter className="p-4 group-data-[state=collapsed]:hidden">
        <div className="rounded-2xl border border-sidebar-border bg-gradient-to-br from-primary/10 to-sidebar-accent/50 p-2 py-4">
          <div className="flex items-center gap-2">
            <div className="grid size-10 place-items-center rounded-lg bg-primary/20 text-primary">
              <User className="size-5" />
            </div>
            <p className="text-sm font-semibold text-sidebar-foreground">
              tejap9316
            </p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

type SidebarNavItemProps = {
  label: string;
  tooltip: string;
  icon: ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
  active?: boolean;
};

function SidebarNavItem({
  to,
  href,
  label,
  tooltip,
  icon,
  onClick,
  active,
}: SidebarNavItemProps) {
  const { pathname } = useLocation();
  const isActive = to ? (active ?? pathname === to) : false;

  return (
    <SidebarMenuItem>
      {to ? (
        <SidebarMenuButton asChild isActive={isActive} tooltip={tooltip}>
          <Link to={to} className="flex items-center gap-2">
            {icon}
            <span>{label}</span>
          </Link>
        </SidebarMenuButton>
      ) : href ? (
        <SidebarMenuButton asChild tooltip={tooltip}>
          <a href={href} className="flex items-center gap-2">
            {icon}
            <span>{label}</span>
          </a>
        </SidebarMenuButton>
      ) : (
        <SidebarMenuButton asChild tooltip={tooltip}>
          <button
            type="button"
            onClick={onClick}
            className="flex items-center gap-2"
          >
            {icon}
            <span>{label}</span>
          </button>
        </SidebarMenuButton>
      )}
    </SidebarMenuItem>
  );
}
