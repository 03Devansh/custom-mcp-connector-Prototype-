import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, MoreHorizontal, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AppShell } from "@/components/aew/shell";
import { ArchitectureDialog } from "@/components/aew/architecture";
import { MetaBadge, StatusDot } from "@/components/aew/primitives";
import { ConnectorIcon, relTime } from "@/components/aew/common";
import { useAew } from "@/lib/aew/store";
import { authLabels } from "@/lib/aew/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Connectors — AEW" },
      { name: "description", content: "Connect external APIs and MCP servers to your AI workflows." },
      { property: "og:title", content: "Connectors — AEW" },
      { property: "og:description", content: "Connect external APIs and MCP servers to your AI workflows." },
    ],
  }),
  component: ConnectorsPage,
});

function ConnectorsPage() {
  const { connectors } = useAew();
  const navigate = useNavigate();
  const [how, setHow] = useState(false);
  return (
    <AppShell breadcrumb={[{ label: "Connectors" }]}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Connectors</h1>
          <p className="mt-1 text-sm text-muted-foreground">Connect external APIs and MCP servers to your AI workflows.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setHow(true)}><BookOpen className="h-4 w-4" /> How it works</Button>
          <Button asChild><Link to="/connectors/new"><Plus className="h-4 w-4" /> Create Connector</Link></Button>
        </div>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {connectors.map((c) => {
          const count = c.connectionType === "mcp" ? `${c.status === "draft" ? c.tools.length : c.selectedTools.length} tools` : `${c.actions.length} actions`;
          return (
            <div key={c.id} className="group relative rounded-xl border border-border bg-card p-5 transition-colors hover:border-foreground/20">
              <div className="flex items-start gap-3">
                <ConnectorIcon name={c.name} iconUrl={c.iconUrl} />
                <div className="min-w-0 flex-1">
                  <Link to="/connectors/$key" params={{ key: c.key }} className="text-sm font-semibold after:absolute after:inset-0">{c.name}</Link>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{c.description}</p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button type="button" aria-label={`Actions for ${c.name}`} className="relative z-10 rounded-md p-1 text-muted-foreground hover:bg-accent"><MoreHorizontal className="h-4 w-4" /></button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => navigate({ to: "/connectors/$key", params: { key: c.key } })}>Open</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => toast("Duplicate is not part of this prototype")}>Duplicate</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => toast("Disable is not part of this prototype")}>Disable</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                <MetaBadge>{c.connectionType === "mcp" ? "MCP" : "HTTP"}</MetaBadge>
                <MetaBadge>{authLabels[c.auth.type]}</MetaBadge>
                <MetaBadge>{count}</MetaBadge>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                <StatusDot status={c.status} />
                <span>Updated {relTime(c.updatedAt)}</span>
              </div>
            </div>
          );
        })}
      </div>
      <ArchitectureDialog open={how} onOpenChange={setHow} />
    </AppShell>
  );
}
