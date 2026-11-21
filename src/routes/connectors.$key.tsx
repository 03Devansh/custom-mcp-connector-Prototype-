import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppShell } from "@/components/aew/shell";
import { InfoCallout, KeyValue, MetaBadge, OperationBadge, RiskBadge, SectionLabel, StatusDot } from "@/components/aew/primitives";
import { ConnectorIcon, exposedTools, relTime } from "@/components/aew/common";
import { ToolExecutionPanel } from "@/components/aew/execution";
import { useAew } from "@/lib/aew/store";
import { seedActivity } from "@/lib/aew/demo";
import { authLabels, type McpTool } from "@/lib/aew/types";

export const Route = createFileRoute("/connectors/$key")({
  head: () => ({
    meta: [
      { title: "Connector details — AEW" },
      { name: "description", content: "Endpoint, authentication, enabled tools and activity for an AEW connector." },
      { property: "og:title", content: "Connector details — AEW" },
      { property: "og:description", content: "Endpoint, authentication, enabled tools and activity for an AEW connector." },
    ],
  }),
  component: Detail,
});

function ToolRow({ t, enabled }: { t: McpTool; enabled: boolean }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 rounded-lg border border-border p-3 ${enabled ? "bg-card" : "bg-muted/30 opacity-70"}`}>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{t.label} <code className="ml-1 font-mono text-xs text-muted-foreground">{t.name}</code></p>
        <p className="text-xs text-muted-foreground">{t.description}</p>
      </div>
      <OperationBadge type={t.operationType} />
      <RiskBadge risk={t.riskLevel} />
    </div>
  );
}

function Detail() {
  const { key } = Route.useParams();
  const { getConnector, updateConnector } = useAew();
  const c = getConnector(key);
  if (!c) {
    return (
      <AppShell breadcrumb={[{ label: "Connectors", to: "/" }, { label: "Not found" }]}>
        <p className="text-sm text-muted-foreground">This connector doesn't exist. <Link to="/" className="text-primary">Back to Connectors</Link></p>
      </AppShell>
    );
  }
  const tools = exposedTools(c);
  const disabled = c.connectionType === "mcp" ? c.tools.filter((t) => !c.selectedTools.includes(t.name)) : [];
  const auth = authLabels[c.auth.type];
  return (
    <AppShell breadcrumb={[{ label: "Connectors", to: "/" }, { label: c.name }]}>
      <div className="flex flex-wrap items-center gap-4">
        <ConnectorIcon name={c.name} iconUrl={c.iconUrl} size="lg" />
        <div className="flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">{c.name}</h1>
          <div className="mt-1 flex items-center gap-2 text-xs"><StatusDot status={c.status} /><MetaBadge>{c.connectionType === "mcp" ? "MCP Server" : "HTTP API"}</MetaBadge></div>
        </div>
      </div>
      <Tabs defaultValue="overview" className="mt-8">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="auth">Authentication</TabsTrigger>
          <TabsTrigger value="tools">Tools</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-5">
          <div className="max-w-xl space-y-2.5 rounded-xl border border-border bg-card p-5">
            <KeyValue label="Endpoint" value={<span className="font-mono text-xs">{c.resolvedEndpoint || c.baseUrl}</span>} />
            <KeyValue label="Key" value={<span className="font-mono">{c.key}</span>} />
            <KeyValue label="Authentication" value={auth} />
            <KeyValue label="Status" value={c.status === "connected" ? "Connected" : "Draft"} />
            <KeyValue label="Version" value={c.version} />
            <KeyValue label="Last tested" value={relTime(c.lastTested)} />
            <KeyValue label={c.connectionType === "mcp" ? "Tools enabled" : "Actions"} value={c.connectionType === "mcp" ? `${c.selectedTools.length} of ${c.tools.length}` : c.actions.length} />
          </div>
        </TabsContent>
        <TabsContent value="auth" className="mt-5">
          <div className="max-w-xl space-y-2.5 rounded-xl border border-border bg-card p-5">
            <KeyValue label="Method" value={auth} />
            {c.auth.type === "oauth2" ? <><KeyValue label="Scopes" value={c.auth.scopes.join(", ")} /><KeyValue label="Token status" value={c.auth.oauthConnected ? "Active · auto-refresh" : "Not authorized"} /></> : null}
            {c.auth.type === "api_key" ? <KeyValue label="Key name" value={`${c.auth.apiKeyName} (${c.auth.apiKeyPlacement})`} /> : null}
            {c.auth.type === "basic" ? <KeyValue label="Username" value={c.auth.username} /> : null}
            {c.auth.type !== "none" ? <KeyValue label="Credential" value="•••••••••••• stored securely" /> : null}
            <p className="flex items-center gap-1.5 pt-2 text-xs text-muted-foreground"><Lock className="h-3.5 w-3.5" /> Secrets are never displayed and never exposed to the AI model.</p>
          </div>
        </TabsContent>
        <TabsContent value="tools" className="mt-5 space-y-6">
          <div className="space-y-2">
            <SectionLabel>Enabled ({tools.length})</SectionLabel>
            {tools.map((t) => <ToolRow key={t.name} t={t} enabled />)}
          </div>
          {disabled.length ? (
            <div className="space-y-2">
              <SectionLabel>Available but disabled ({disabled.length})</SectionLabel>
              {disabled.map((t) => <ToolRow key={t.name} t={t} enabled={false} />)}
            </div>
          ) : null}
          <InfoCallout title="Tool permission model">Only enabled tools are visible to agents and workflows using this connector.</InfoCallout>
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold">Test a tool</h3>
            <ToolExecutionPanel tools={tools} authLabel={auth} onResult={(r) => updateConnector(c.key, { executions: [r, ...c.executions], lastTested: r.timestamp })} />
          </div>
        </TabsContent>
        <TabsContent value="activity" className="mt-5">
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs text-muted-foreground"><tr><th className="px-4 py-2">Time</th><th className="px-4 py-2">Tool</th><th className="px-4 py-2">Status</th><th className="px-4 py-2">Duration</th></tr></thead>
              <tbody>
                {[
                  ...c.executions.map((e) => ({ time: new Date(e.timestamp).toLocaleTimeString(), tool: e.toolLabel, status: e.status === "success" ? e.note ?? "Success" : `Error ${e.statusCode ?? "timeout"}`, duration: `${e.durationMs} ms` })),
                  ...seedActivity,
                ].map((a, i) => (
                  <tr key={i} className="border-t border-border"><td className="px-4 py-2 font-mono text-xs">{a.time}</td><td className="px-4 py-2">{a.tool}</td><td className="px-4 py-2">{a.status}</td><td className="px-4 py-2 text-muted-foreground">{a.duration}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button variant="ghost" asChild className="mt-4"><Link to="/">Back to Connectors</Link></Button>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
