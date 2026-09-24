import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Globe, KeyRound, Loader2, Lock, Server, ShieldCheck, Ticket, User, Eye, EyeOff, Workflow } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useAew } from "@/lib/aew/store";
import { httpPresets, resolveMcpServer } from "@/lib/aew/demo";
import { authLabels, emptyAuth, type AuthType, type Connector, type McpTool } from "@/lib/aew/types";
import { CodeBlock, DemoBadge, Field, InfoCallout, KeyValue, MetaBadge, OperationBadge, RiskBadge, SectionLabel, StepIndicator, Timeline } from "./primitives";
import { ConnectorIcon, NativeSelect, exposedTools, inputCls, slugify } from "./common";
import { ToolCatalog } from "./tool-catalog";
import { ToolDetailDrawer } from "./tool-drawer";
import { OAuthDemoModal } from "./oauth";
import { HttpActionBuilder } from "./http-builder";
import { ToolExecutionPanel } from "./execution";

const STEPS = ["Basic Configuration", "Authentication", "Tools & Actions", "Review & Test", "Saved"];
const isUrl = (v: string) => /^https?:\/\/[^\s.]+\.[^\s]+$|^https?:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*(:\d+)?(\/\S*)?$/i.test(v.trim());
const DEMO_KEYS = ["jira", "atlassian", "asana", "slack"];

const newDraft = (): Connector => ({
  id: crypto.randomUUID(),
  name: "",
  key: "",
  description: "",
  iconUrl: "",
  version: "1.0.0",
  connectionType: "mcp",
  baseUrl: "",
  resolvedEndpoint: "",
  serverName: "",
  auth: { ...emptyAuth },
  tools: [],
  selectedTools: [],
  actions: [],
  status: "draft",
  updatedAt: new Date().toISOString(),
  lastTested: null,
  executions: [],
});

function Card({ title, desc, children, right }: { title: string; desc?: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          {desc ? <p className="mt-1 text-sm text-muted-foreground">{desc}</p> : null}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

function ChoiceCard({ active, onClick, icon: Icon, title, desc, tag }: { active: boolean; onClick: () => void; icon: typeof Server; title: string; desc: string; tag?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors",
        active ? "border-primary bg-primary/[0.04] ring-1 ring-primary" : "border-border hover:border-foreground/20",
      )}
    >
      <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-md", active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
          {title}
          {tag ? <MetaBadge>{tag}</MetaBadge> : null}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{desc}</span>
      </span>
      {active ? <Check className="h-4 w-4 text-primary" /> : null}
    </button>
  );
}

function SecretInput({ value, onChange, label, placeholder }: { value: string; onChange: (v: string) => void; label: string; placeholder?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input aria-label={label} type={show ? "text" : "password"} autoComplete="off" className={cn(inputCls, "pr-9")} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      <button type="button" aria-label={show ? "Hide" : "Show"} onClick={() => setShow((s) => !s)} className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground">
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

const DISCOVERY = ["Connecting to MCP server…", "Validating endpoint…", "Discovering capabilities…", "Fetching available tools…"];
const CONN_TEST = ["Validate configuration", "Connect to endpoint", "Authenticate", "Discover tools", "Validate tool definitions"];

export function ConnectorWizard() {
  const { demoMode, upsertConnector } = useAew();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [d, setD] = useState<Connector>(newDraft);
  const [keyEdited, setKeyEdited] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [discover, setDiscover] = useState(-1); // -1 idle, 0..3 running, 4 done
  const [preset, setPreset] = useState("");
  const [drawerTool, setDrawerTool] = useState<McpTool | null>(null);
  const [oauthOpen, setOauthOpen] = useState(false);
  const [connTest, setConnTest] = useState(-1);
  const set = (p: Partial<Connector>) => setD((x) => ({ ...x, ...p }));
  const setAuth = (p: Partial<Connector["auth"]>) => setD((x) => ({ ...x, auth: { ...x.auth, ...p } }));

  const isMcp = d.connectionType === "mcp";
  const keyword = demoMode && DEMO_KEYS.some((k) => d.baseUrl.toLowerCase().includes(k));
  const preview = isMcp && d.baseUrl.trim() && (keyword || isUrl(d.baseUrl)) ? resolveMcpServer(d.baseUrl) : null;
  const discovered = discover === 4;

  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!d.name.trim()) e.name = "Connector name is required";
      if (!d.key.trim()) e.key = "Connector key is required";
      else if (!/^[a-z0-9_]+$/.test(d.key)) e.key = "Use lowercase letters, numbers and underscores";
      if (!d.baseUrl.trim()) e.baseUrl = "Base URL is required";
      else if (isMcp && !keyword && !isUrl(d.baseUrl)) e.baseUrl = demoMode ? "Enter a valid URL (or a demo keyword like “Jira”)" : "Enter a valid URL";
      else if (!isMcp && !isUrl(d.baseUrl)) e.baseUrl = "Enter a valid URL, e.g. https://api.example.com/v1";
      else if (isMcp && !discovered) e.baseUrl = "Connect to the server to discover its tools before continuing";
    }
    if (s === 1) {
      const a = d.auth;
      if (a.type === "api_key") {
        if (!a.apiKeyName.trim()) e.apiKeyName = "Key name is required";
        if (!a.apiKeyValue.trim()) e.apiKeyValue = "API key is required";
      }
      if (a.type === "bearer" && !a.bearerToken.trim()) e.bearerToken = "Access token is required";
      if (a.type === "basic") {
        if (!a.username.trim()) e.username = "Username is required";
        if (!a.password.trim()) e.password = "Password is required";
      }
      if (a.type === "oauth2") {
        if (!a.authorizationUrl.trim()) e.authorizationUrl = "Authorization URL is required";
        if (!a.tokenUrl.trim()) e.tokenUrl = "Token URL is required";
        if (!a.clientId.trim()) e.clientId = "Client ID is required";
        if (!a.oauthConnected && !e.clientId) e.oauth = "Complete the OAuth authorization to continue";
      }
    }
    if (s === 2) {
      if (isMcp && d.selectedTools.length === 0) e.tools = "Select at least one tool";
      if (!isMcp && d.actions.length === 0) e.tools = "Add at least one action";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate(step)) return;
    if (step === 1 && d.auth.type !== "none" && d.auth.type !== "oauth2") setAuth({ credentialStored: true });
    const n = step + 1;
    setStep(n);
    setMaxStep((m) => Math.max(m, n));
    window.scrollTo({ top: 0 });
  };

  const runDiscovery = () => {
    if (!d.baseUrl.trim() || (!keyword && !isUrl(d.baseUrl))) {
      setErrors({ baseUrl: demoMode ? "Enter a valid URL (or a demo keyword like “Jira”)" : "Enter a valid URL" });
      return;
    }
    setErrors({});
    const profile = resolveMcpServer(d.baseUrl);
    DISCOVERY.forEach((_, i) => setTimeout(() => setDiscover(i), i * 550));
    setTimeout(() => {
      setDiscover(4);
      setD((x) => ({
        ...x,
        serverName: profile.name,
        resolvedEndpoint: profile.endpoint,
        tools: profile.tools,
        selectedTools: [],
        auth: x.auth.type === "none" ? { ...x.auth, type: profile.suggestedAuth, clientId: demoMode ? "aew-demo-client" : "" } : x.auth,
      }));
    }, DISCOVERY.length * 550);
  };

  const applyPreset = (id: string) => {
    setPreset(id);
    const p = httpPresets.find((x) => x.id === id);
    if (!p) return;
    set({ baseUrl: p.baseUrl, actions: p.actions.map((a) => ({ ...a })), name: d.name || p.name, key: keyEdited ? d.key : slugify(d.name || p.name) });
  };

  const runConnTest = () => {
    setConnTest(0);
    CONN_TEST.forEach((_, i) => setTimeout(() => setConnTest(i + 1), (i + 1) * 500));
    setTimeout(() => set({ lastTested: new Date().toISOString() }), CONN_TEST.length * 500);
  };

  const save = () => {
    const c = { ...d, status: "connected" as const, updatedAt: new Date().toISOString(), resolvedEndpoint: d.resolvedEndpoint || d.baseUrl, serverName: d.serverName || d.name };
    upsertConnector(c);
    setD(c);
    setStep(4);
    setMaxStep(4);
  };

  const authLabel = authLabels[d.auth.type];
  const tools = exposedTools(d);
  const serviceName = d.serverName.replace(/ MCP Server$/, "") || d.name || "Example Service";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Create Custom Connector</h1>
          <p className="mt-1 text-sm text-muted-foreground">Connect → authenticate → choose capabilities → test → make available to workflows.</p>
        </div>
        {demoMode ? <DemoBadge /> : null}
      </div>

      <StepIndicator steps={STEPS} current={step} onSelect={step < 4 ? (i) => i <= maxStep && i < 4 && setStep(i) : undefined} />

      {step === 0 ? (
        <div className="space-y-6">
          <Card title="Connector details" desc="Metadata that identifies this connector in AEW. No credentials are stored here.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Connector name" required error={errors.name}>
                <input aria-label="Connector name" className={inputCls} value={d.name} placeholder="Jira MCP" onChange={(e) => set({ name: e.target.value, key: keyEdited ? d.key : slugify(e.target.value) })} />
              </Field>
              <Field label="Connector key" required error={errors.key} helper="Stable identifier used by workflows. Auto-generated from the name." hint="Workflows reference connectors by key, so renaming the connector never breaks them.">
                <input aria-label="Connector key" className={cn(inputCls, "font-mono")} value={d.key} placeholder="jira_mcp" onChange={(e) => { setKeyEdited(true); set({ key: e.target.value }); }} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Description" helper="Helps teammates — and AI agents — understand what this connector is for.">
                  <Textarea aria-label="Description" rows={2} value={d.description} placeholder="Connect Jira project management capabilities to AEW workflows." onChange={(e) => set({ description: e.target.value })} />
                </Field>
              </div>
              <Field label="Icon URL" helper="Optional. A placeholder is generated from the name.">
                <div className="flex items-center gap-2">
                  <ConnectorIcon name={d.name || "C"} iconUrl={d.iconUrl} size="sm" />
                  <input aria-label="Icon URL" className={inputCls} value={d.iconUrl} placeholder="https://…/icon.png" onChange={(e) => set({ iconUrl: e.target.value })} />
                </div>
              </Field>
              <Field label="Version">
                <input aria-label="Version" className={cn(inputCls, "font-mono")} value={d.version} onChange={(e) => set({ version: e.target.value })} />
              </Field>
            </div>
          </Card>

          <Card title="Connection" desc="How AEW reaches the external system. This is separate from how it authenticates.">
            <div className="grid gap-3 sm:grid-cols-2">
              <ChoiceCard
                active={isMcp}
                onClick={() => { set({ connectionType: "mcp", baseUrl: "", actions: [] }); setDiscover(-1); setErrors({}); }}
                icon={Server}
                title="MCP Protocol Server"
                tag="Recommended"
                desc="Recommended for AI-native integrations. The server advertises its tools and schemas, which AEW discovers automatically."
              />
              <ChoiceCard
                active={!isMcp}
                onClick={() => { set({ connectionType: "http", baseUrl: "", tools: [], selectedTools: [], serverName: "" }); setDiscover(-1); setErrors({}); }}
                icon={Globe}
                title="HTTP API"
                desc="Any REST endpoint. You define each action (method, path, parameters) manually."
              />
            </div>

            <div className="mt-5 space-y-4">
              {!isMcp ? (
                <Field label="Start from a demo preset" helper="Shows the same framework works for any HTTP API.">
                  <NativeSelect ariaLabel="HTTP preset" value={preset} onChange={applyPreset} options={[{ value: "", label: "None — define from scratch" }, ...httpPresets.map((p) => ({ value: p.id, label: `${p.name} (${p.actions.length} actions)` }))]} />
                </Field>
              ) : null}
              <Field
                label={isMcp ? "MCP server URL" : "Base URL"}
                required
                error={errors.baseUrl}
                helper={isMcp ? (demoMode ? "Try “Jira”, “Asana”, “Slack”, or any URL like https://mcp.acme.com/mcp" : "The MCP endpoint, e.g. https://mcp.example.com/mcp") : "Actions are resolved relative to this URL."}
                hint={isMcp ? "The URL is only an address. Tools come from the server itself when AEW asks it what it can do." : undefined}
              >
                <div className="flex gap-2">
                  <input
                    aria-label="Base URL"
                    className={cn(inputCls, "font-mono")}
                    value={d.baseUrl}
                    placeholder={isMcp ? "https://mcp.example.com/mcp" : "https://api.example.com/v1"}
                    onChange={(e) => { set({ baseUrl: e.target.value }); if (discover !== -1) setDiscover(-1); }}
                  />
                  {isMcp ? (
                    <Button onClick={runDiscovery} disabled={discover >= 0 && discover < 4} className="shrink-0">
                      {discover >= 0 && discover < 4 ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      Connect & Discover Tools
                    </Button>
                  ) : null}
                </div>
              </Field>

              {preview && discover === -1 ? (
                <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span className="font-medium">{preview.isDemoProfile ? "Server recognized" : "Valid MCP endpoint"}</span>
                  <span className="text-muted-foreground">{preview.name} · {preview.isDemoProfile ? "Demo server detected" : "Connected in demo mode"}</span>
                  {preview.isDemoProfile ? <DemoBadge /> : null}
                </div>
              ) : null}

              {isMcp && discover >= 0 ? (
                <div className="grid gap-4 rounded-xl border border-border bg-muted/20 p-4 md:grid-cols-2">
                  <div>
                    <SectionLabel>Discovery</SectionLabel>
                    <div className="mt-3">
                      <Timeline items={DISCOVERY.map((l, i) => ({ label: l.replace("…", ""), state: discover > i ? "done" : discover === i ? "active" : "pending" }))} />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                      {["AEW connects", "discovers tools", "receives definitions", "displays catalog"].map((s, i) => (
                        <span key={s} className="flex items-center gap-1.5">
                          {i > 0 ? <ArrowRight className="h-3 w-3" /> : null}
                          <span className={cn("rounded border px-1.5 py-0.5", discover > i ? "border-success/40 text-foreground" : "border-border")}>{s}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                  {discovered ? (
                    <div className="space-y-2 rounded-lg border border-success/30 bg-card p-4">
                      <p className="flex items-center gap-2 text-sm font-semibold"><CheckCircle2 className="h-4 w-4 text-success" /> Connection successful</p>
                      <KeyValue label="Server" value={d.serverName} />
                      <KeyValue label="Protocol" value="MCP" />
                      <KeyValue label="Endpoint" value={<span className="font-mono text-xs">{d.resolvedEndpoint}</span>} />
                      <KeyValue label="Status" value={<span className="text-success">Available</span>} />
                      <KeyValue label="Tools advertised" value={`${d.tools.length} tools`} />
                      {demoMode ? <div className="pt-1"><DemoBadge /></div> : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </Card>
        </div>
      ) : null}

      {step === 1 ? (
        <Card title="Authentication" desc="How AEW proves its identity to the external system. MCP is a protocol — it doesn't decide authentication." right={isMcp && d.serverName ? <MetaBadge>{d.serverName}</MetaBadge> : null}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {([
              ["none", Globe, "Public endpoints or internal services on a trusted network."],
              ["api_key", KeyRound, "A static key sent in a header or query parameter."],
              ["bearer", Ticket, "A pre-issued access token sent as Authorization: Bearer."],
              ["basic", User, "Username and password, base64-encoded over TLS."],
              ["oauth2", ShieldCheck, "Delegated, scoped access via an authorization server. Recommended for SaaS."],
            ] as const).map(([t, icon, desc]) => (
              <ChoiceCard key={t} active={d.auth.type === t} onClick={() => { setAuth({ type: t as AuthType }); setErrors({}); }} icon={icon} title={authLabels[t]} desc={desc} />
            ))}
          </div>

          <div className="mt-6 max-w-2xl space-y-4">
            {d.auth.type === "none" ? (
              <InfoCallout tone="warning" title="No credential will be sent">Only use this for public or network-restricted endpoints.</InfoCallout>
            ) : null}
            {d.auth.type === "api_key" ? (
              <>
                <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
                  <Field label="Key name" required error={errors.apiKeyName}>
                    <input aria-label="Key name" className={cn(inputCls, "font-mono")} value={d.auth.apiKeyName} onChange={(e) => setAuth({ apiKeyName: e.target.value })} />
                  </Field>
                  <Field label="Placement">
                    <NativeSelect ariaLabel="Placement" value={d.auth.apiKeyPlacement} onChange={(v) => setAuth({ apiKeyPlacement: v as "header" | "query" })} options={[{ value: "header", label: "Header" }, { value: "query", label: "Query" }]} />
                  </Field>
                </div>
                <Field label="API key" required error={errors.apiKeyValue} helper={d.auth.apiKeyValue ? "✓ Credential will be stored securely" : undefined}>
                  <SecretInput label="API key" value={d.auth.apiKeyValue} onChange={(v) => setAuth({ apiKeyValue: v })} placeholder="sk_live_…" />
                </Field>
              </>
            ) : null}
            {d.auth.type === "bearer" ? (
              <Field label="Access token" required error={errors.bearerToken} helper="Sent as Authorization: Bearer <token>.">
                <SecretInput label="Access token" value={d.auth.bearerToken} onChange={(v) => setAuth({ bearerToken: v })} />
              </Field>
            ) : null}
            {d.auth.type === "basic" ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Username" required error={errors.username}>
                    <input aria-label="Username" className={inputCls} value={d.auth.username} onChange={(e) => setAuth({ username: e.target.value })} />
                  </Field>
                  <Field label="Password" required error={errors.password}>
                    <SecretInput label="Password" value={d.auth.password} onChange={(v) => setAuth({ password: v })} />
                  </Field>
                </div>
                <InfoCallout tone="warning" title="Requires HTTPS">Basic credentials are only base64-encoded. AEW refuses to send them over non-TLS connections.</InfoCallout>
              </>
            ) : null}
            {d.auth.type === "oauth2" ? (
              <>
                <InfoCallout title="No tokens to paste">AEW runs the OAuth flow itself and receives access and refresh tokens directly from the authorization server.</InfoCallout>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Authorization server URL" required error={errors.authorizationUrl}>
                    <input aria-label="Authorization server URL" className={cn(inputCls, "font-mono text-xs")} value={d.auth.authorizationUrl} onChange={(e) => setAuth({ authorizationUrl: e.target.value })} />
                  </Field>
                  <Field label="Token URL" required error={errors.tokenUrl}>
                    <input aria-label="Token URL" className={cn(inputCls, "font-mono text-xs")} value={d.auth.tokenUrl} onChange={(e) => setAuth({ tokenUrl: e.target.value })} />
                  </Field>
                  <Field label="Client ID" required error={errors.clientId}>
                    <input aria-label="Client ID" className={cn(inputCls, "font-mono")} value={d.auth.clientId} onChange={(e) => setAuth({ clientId: e.target.value })} />
                  </Field>
                  <Field label="Client secret">
                    <SecretInput label="Client secret" value={d.auth.clientSecret} onChange={(v) => setAuth({ clientSecret: v })} />
                  </Field>
                </div>
                <Field label="Scopes" hint="Scopes limit what AEW may do with the granted access — independent of which tools you select.">
                  <div className="flex flex-wrap gap-2">
                    {["read", "write", "admin"].map((s) => {
                      const on = d.auth.scopes.includes(s);
                      return (
                        <button key={s} type="button" aria-pressed={on} onClick={() => setAuth({ scopes: on ? d.auth.scopes.filter((x) => x !== s) : [...d.auth.scopes, s], oauthConnected: false })}
                          className={cn("rounded-md border px-3 py-1 font-mono text-xs", on ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground")}>
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </Field>
                <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted/30 p-4">
                  {d.auth.oauthConnected ? (
                    <p className="flex items-center gap-2 text-sm font-medium"><CheckCircle2 className="h-4 w-4 text-success" /> Authorization successful · Connection established</p>
                  ) : (
                    <p className="text-sm text-muted-foreground">Not authorized yet.</p>
                  )}
                  <Button className="ml-auto" variant={d.auth.oauthConnected ? "outline" : "default"} onClick={() => { if (!d.auth.clientId.trim()) return setErrors({ clientId: "Client ID is required" }); setOauthOpen(true); }}>
                    <Lock className="h-4 w-4" /> {d.auth.oauthConnected ? "Reconnect" : "Connect with OAuth"}
                  </Button>
                </div>
                {errors.oauth ? <p className="text-xs font-medium text-destructive">{errors.oauth}</p> : null}
              </>
            ) : null}
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="h-3.5 w-3.5" /> Credentials are stored separately from connector metadata and are never exposed to the AI model.</p>
          </div>
          <OAuthDemoModal open={oauthOpen} onOpenChange={setOauthOpen} serviceName={serviceName} scopes={d.auth.scopes}
            onAuthorized={(scopes) => { setAuth({ oauthConnected: true, credentialStored: true, scopes }); setErrors({}); }} />
        </Card>
      ) : null}

      {step === 2 ? (
        <Card title="Tools & Actions" desc={isMcp ? "Choose which discovered tools this connector exposes. Discovery shows what exists; selection decides what's allowed." : "Actions define exactly what workflows can do with this API."}>
          {isMcp ? (
            <ToolCatalog
              serverName={d.serverName}
              tools={d.tools}
              selected={d.selectedTools}
              onToggle={(n) => set({ selectedTools: d.selectedTools.includes(n) ? d.selectedTools.filter((x) => x !== n) : [...d.selectedTools, n] })}
              onSelectAll={() => set({ selectedTools: d.tools.map((t) => t.name) })}
              onClearAll={() => set({ selectedTools: [] })}
              onViewSchema={setDrawerTool}
            />
          ) : (
            <HttpActionBuilder actions={d.actions} baseUrl={d.baseUrl} authLabel={authLabel} onChange={(actions) => set({ actions })} />
          )}
          {errors.tools ? <p className="mt-3 text-xs font-medium text-destructive">{errors.tools}</p> : null}
          <div className="mt-5 rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm">
            {isMcp ? (
              <span><b>{d.tools.length}</b> tools discovered · <b>{d.selectedTools.length}</b> selected · only selected tools ship with the connector</span>
            ) : (
              <span><b>{d.actions.length}</b> actions configured</span>
            )}
          </div>
          <ToolDetailDrawer tool={drawerTool} onOpenChange={(o) => !o && setDrawerTool(null)} />
        </Card>
      ) : null}

      {step === 3 ? (
        <div className="space-y-6">
          <Card title="Review" desc="Confirm the configuration before making it available to workflows.">
            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <SectionLabel>Configuration</SectionLabel>
                <KeyValue label="Name" value={d.name} />
                <KeyValue label="Key" value={<span className="font-mono">{d.key}</span>} />
                <KeyValue label="Version" value={d.version} />
              </div>
              <div className="space-y-2">
                <SectionLabel>Connection & auth</SectionLabel>
                <KeyValue label="Type" value={isMcp ? "MCP Server" : "HTTP API"} />
                <KeyValue label="Endpoint" value={<span className="font-mono text-xs">{d.resolvedEndpoint || d.baseUrl}</span>} />
                <KeyValue label="Auth" value={authLabel} />
                {d.auth.type === "oauth2" ? <KeyValue label="Scopes" value={d.auth.scopes.join(", ")} /> : null}
                {d.auth.type !== "none" ? <KeyValue label="Credential" value="•••••••• stored securely" /> : null}
              </div>
              <div className="space-y-2">
                <SectionLabel>Capabilities</SectionLabel>
                <p className="text-sm font-medium">{isMcp ? `${d.selectedTools.length} of ${d.tools.length} tools selected` : `${d.actions.length} actions configured`}</p>
                <div className="flex flex-wrap gap-1.5">
                  {tools.map((t) => <MetaBadge key={t.name} className="font-mono">{t.name}</MetaBadge>)}
                </div>
              </div>
            </div>
            <div className="mt-5">
              <InfoCallout title="Tool permission model">
                Only selected tools are available to workflows using this connector. Discovery (what the server offers) and authorization (what the credential allows) are separate — both must permit a call.
              </InfoCallout>
            </div>
          </Card>

          <Card title="Test connection" right={connTest === CONN_TEST.length ? <MetaBadge className="text-success">Passed</MetaBadge> : null}>
            <div className="flex flex-wrap items-start gap-6">
              <Button onClick={runConnTest} disabled={connTest >= 0 && connTest < CONN_TEST.length}>
                {connTest >= 0 && connTest < CONN_TEST.length ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Test Connection
              </Button>
              {connTest >= 0 ? (
                <div className="min-w-64 flex-1">
                  <Timeline items={CONN_TEST.map((l, i) => ({ label: l, state: connTest > i ? "done" : connTest === i ? "active" : "pending", detail: i === 2 && connTest > i ? authLabel : undefined }))} />
                  {connTest === CONN_TEST.length ? <p className="mt-3 flex items-center gap-2 text-sm font-medium"><CheckCircle2 className="h-4 w-4 text-success" /> Connection test successful</p> : null}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Runs a simulated end-to-end check of endpoint, credentials and tool definitions.</p>
              )}
            </div>
          </Card>

          <Card title="Test a tool" desc="Invoke a selected tool with real arguments. The form is generated from the tool's input schema.">
            <ToolExecutionPanel tools={tools} authLabel={authLabel} onResult={(r) => setD((x) => ({ ...x, executions: [r, ...x.executions] }))} />
          </Card>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/15"><Check className="h-6 w-6 text-success" /></span>
          <h2 className="mt-4 text-xl font-semibold">Connector created successfully</h2>
          <p className="mt-1 text-sm text-muted-foreground">It's now available to AEW workflows.</p>
          <div className="mx-auto mt-6 max-w-sm space-y-2 text-left">
            <KeyValue label="Connector" value={d.name} />
            <KeyValue label="Status" value={<span className="text-success">Connected</span>} />
            <KeyValue label="Type" value={isMcp ? "MCP Server" : "HTTP API"} />
            <KeyValue label={isMcp ? "Tools enabled" : "Actions"} value={isMcp ? `${d.selectedTools.length} of ${d.tools.length}` : d.actions.length} />
          </div>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Button onClick={() => navigate({ to: "/connectors/$key", params: { key: d.key } })}>Open Connector</Button>
            <Button variant="outline" onClick={() => toast("Workflow builder isn't part of this prototype", { description: `${d.name} would appear in the step library.` })}><Workflow className="h-4 w-4" /> Create Workflow</Button>
            <Button variant="ghost" asChild><Link to="/">Back to Connectors</Link></Button>
          </div>
        </div>
      ) : null}

      {step < 4 ? (
        <div className="flex items-center justify-between border-t border-border pt-5">
          {step === 0 ? (
            <Button variant="ghost" asChild><Link to="/">Cancel</Link></Button>
          ) : (
            <Button variant="ghost" onClick={() => setStep(step - 1)}><ArrowLeft className="h-4 w-4" /> Back</Button>
          )}
          {step < 3 ? (
            <Button onClick={next}>Continue <ArrowRight className="h-4 w-4" /></Button>
          ) : (
            <Button onClick={save}>Save Connector</Button>
          )}
        </div>
      ) : null}
      {step === 3 && d.executions.length ? <CodeBlock className="hidden" code="" /> : null}
      {step === 2 && isMcp ? <span className="hidden"><OperationBadge type="read" /><RiskBadge risk="low" /></span> : null}
    </div>
  );
}
