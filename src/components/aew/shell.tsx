import { Link, useRouterState } from "@tanstack/react-router";
import {
  Boxes,
  ChevronRight,
  Cpu,
  GitBranch,
  LayoutDashboard,
  Menu,
  Play,
  Plug,
  Settings,
  Workflow,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAew } from "@/lib/aew/store";
import { ArchitectureDialog } from "./architecture";

const nav = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/" as const, disabled: true },
  { label: "Agents", icon: Cpu, to: "/" as const, disabled: true },
  { label: "Workflows", icon: Workflow, to: "/" as const, disabled: true },
  { label: "Connectors", icon: Plug, to: "/" as const, disabled: false },
  { label: "Executions", icon: Play, to: "/" as const, disabled: true },
  { label: "Templates", icon: Boxes, to: "/" as const, disabled: true },
  { label: "Settings", icon: Settings, to: "/" as const, disabled: true },
];

function SidebarContent() {
  return (
    <div className="flex h-full flex-col gap-6 bg-sidebar px-3 py-5">
      <div className="flex items-center gap-2.5 px-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
          A
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-tight text-sidebar-foreground">AEW</p>
          <p className="text-[10px] text-muted-foreground">Agentic Execution Workflows</p>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5">
        {nav.map((item) => {
          const active = item.label === "Connectors";
          const Icon = item.icon;
          const className = cn(
            "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
            active
              ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
              : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
          );
          if (item.disabled) {
            return (
              <button key={item.label} type="button" className={cn(className, "cursor-default opacity-70")}>
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          }
          return (
            <Link key={item.label} to={item.to} className={className}>
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="rounded-lg border border-sidebar-border bg-card p-3">
        <p className="text-[11px] font-semibold text-foreground">Prototype workspace</p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          All external systems in this environment are simulated. No live credentials are used.
        </p>
      </div>
    </div>
  );
}

export function AppShell({
  breadcrumb,
  children,
}: {
  breadcrumb: Array<{ label: string; to?: string }>;
  children: ReactNode;
}) {
  const { demoMode, setDemoMode } = useAew();
  const [archOpen, setArchOpen] = useState(false);
  useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-sidebar-border lg:block">
        <SidebarContent />
      </aside>
      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
            <Sheet>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open navigation"
                  className="rounded-md border border-border p-1.5 text-muted-foreground lg:hidden"
                >
                  <Menu className="h-4 w-4" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <SidebarContent />
              </SheetContent>
            </Sheet>

            <nav className="flex min-w-0 items-center gap-1.5 text-sm">
              {breadcrumb.map((crumb, i) => (
                <span key={crumb.label} className="flex min-w-0 items-center gap-1.5">
                  {i > 0 ? <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" /> : null}
                  {crumb.to ? (
                    <Link to={crumb.to as "/"} className="truncate text-muted-foreground hover:text-foreground">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="truncate font-medium text-foreground">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-3">
              <button
                type="button"
                onClick={() => setArchOpen(true)}
                className="hidden items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent sm:inline-flex"
              >
                <GitBranch className="h-3.5 w-3.5" />
                Show Architecture
              </button>
              <div className="flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5">
                <span className="text-xs font-medium text-foreground">
                  Demo Mode: {demoMode ? "ON" : "OFF"}
                </span>
                <Switch checked={demoMode} onCheckedChange={setDemoMode} aria-label="Toggle demo mode" />
              </div>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
      <ArchitectureDialog open={archOpen} onOpenChange={setArchOpen} />
    </div>
  );
}
