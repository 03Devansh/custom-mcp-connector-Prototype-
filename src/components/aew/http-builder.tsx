import { useState } from "react";
import { Loader2, Pencil, Play, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { HttpAction, HttpParam, ParamLocation } from "@/lib/aew/types";
import { mockActionResponse } from "@/lib/aew/demo";
import { CodeBlock, Field, InfoCallout, MetaBadge, OperationBadge, RiskBadge, SectionLabel } from "./primitives";
import { NativeSelect, inputCls, slugify } from "./common";

const methods = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
const locations: ParamLocation[] = ["path", "query", "header", "body"];
const uid = () => Math.random().toString(36).slice(2, 10);

const blank = (): HttpAction => ({
  id: uid(),
  name: "",
  key: "",
  description: "",
  method: "POST",
  endpoint: "/",
  params: [],
  body: '{\n  "name": "Devansh"\n}',
  operationType: "write",
  riskLevel: "medium",
});

function classify(m: HttpAction["method"]) {
  return {
    operationType: m === "GET" ? "read" : m === "DELETE" ? "destructive" : "write",
    riskLevel: m === "GET" ? "low" : m === "DELETE" ? "high" : "medium",
  } as const;
}

function ActionForm({
  initial,
  baseUrl,
  authLabel,
  onSave,
  onCancel,
}: {
  initial: HttpAction;
  baseUrl: string;
  authLabel: string;
  onSave: (a: HttpAction) => void;
  onCancel: () => void;
}) {
  const [a, setA] = useState<HttpAction>(initial);
  const [err, setErr] = useState<string>("");
  const [testing, setTesting] = useState(false);
  const [test, setTest] = useState<{ status: number; ms: number; body: unknown } | null>(null);
  const set = (patch: Partial<HttpAction>) => setA((p) => ({ ...p, ...patch }));
  const setParam = (id: string, patch: Partial<HttpParam>) =>
    set({ params: a.params.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  const hasBody = a.method !== "GET" && a.method !== "DELETE";
  let bodyError = "";
  if (hasBody && a.body.trim()) {
    try {
      JSON.parse(a.body);
    } catch {
      bodyError = "Invalid JSON";
    }
  }

  const runTest = () => {
    setTesting(true);
    setTest(null);
    setTimeout(() => {
      const r = mockActionResponse(a.name || "action");
      setTest({ status: r.status, ms: 180 + Math.round(Math.random() * 220), body: r.body });
      setTesting(false);
    }, 800);
  };

  const save = () => {
    if (!a.name.trim()) return setErr("Action name is required");
    if (!a.endpoint.trim().startsWith("/")) return setErr("Endpoint must start with /");
    if (bodyError) return setErr("Fix the request body JSON");
    onSave({ ...a, key: slugify(a.name), ...classify(a.method) });
  };

  return (
    <div className="space-y-5 rounded-xl border border-primary/30 bg-card p-5">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">{initial.name ? `Edit “${initial.name}”` : "New action"}</h4>
        <button type="button" onClick={onCancel} aria-label="Close" className="text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Action name" required error={err && !a.name.trim() ? err : undefined}>
          <input className={inputCls} value={a.name} onChange={(e) => set({ name: e.target.value })} placeholder="Create Customer" />
        </Field>
        <Field label="Description" helper="Shown to the AI agent so it knows when to use this action.">
          <input className={inputCls} value={a.description} onChange={(e) => set({ description: e.target.value })} placeholder="Create a new customer record" />
        </Field>
      </div>
      <Field label="Request" required error={err && a.name.trim() ? err : undefined}>
        <div className="flex gap-2">
          <NativeSelect className="w-28 font-mono" ariaLabel="HTTP method" value={a.method} onChange={(v) => set({ method: v as HttpAction["method"] })} options={methods.map((m) => ({ value: m, label: m }))} />
          <div className="flex min-w-0 flex-1 items-center rounded-md border border-input bg-muted/40 pl-3 text-xs text-muted-foreground">
            <span className="hidden truncate font-mono sm:inline">{baseUrl.replace(/\/$/, "")}</span>
            <input aria-label="Endpoint" className="h-9 min-w-0 flex-1 rounded-r-md border-0 bg-background px-2 font-mono text-sm text-foreground outline-none" value={a.endpoint} onChange={(e) => set({ endpoint: e.target.value })} />
          </div>
        </div>
      </Field>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <SectionLabel>Parameters</SectionLabel>
          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => set({ params: [...a.params, { id: uid(), name: "", type: "string", location: "query", required: false }] })}>
            <Plus className="h-3.5 w-3.5" /> Add parameter
          </Button>
        </div>
        {a.params.length === 0 ? <p className="text-xs text-muted-foreground">No parameters.</p> : null}
        {a.params.map((p) => (
          <div key={p.id} className="grid grid-cols-[1fr_100px_100px_auto_auto] items-center gap-2">
            <input aria-label="Parameter name" className={inputCls} value={p.name} placeholder="name" onChange={(e) => setParam(p.id, { name: e.target.value })} />
            <NativeSelect ariaLabel="Type" value={p.type} onChange={(v) => setParam(p.id, { type: v })} options={["string", "number", "boolean"].map((t) => ({ value: t, label: t }))} />
            <NativeSelect ariaLabel="Location" value={p.location} onChange={(v) => setParam(p.id, { location: v as ParamLocation })} options={locations.map((l) => ({ value: l, label: l[0]!.toUpperCase() + l.slice(1) }))} />
            <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <input type="checkbox" checked={p.required} onChange={(e) => setParam(p.id, { required: e.target.checked })} /> Required
            </label>
            <button type="button" aria-label="Remove parameter" onClick={() => set({ params: a.params.filter((x) => x.id !== p.id) })} className="text-muted-foreground hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {hasBody ? (
        <Field label="Request body (JSON)" error={bodyError || undefined}>
          <Textarea className="font-mono text-xs" rows={5} value={a.body} onChange={(e) => set({ body: e.target.value })} />
        </Field>
      ) : null}

      <InfoCallout title="Authentication applied automatically">
        Requests use the connector's configured credential ({authLabel}). You never add secrets to individual actions.
      </InfoCallout>

      <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
        <div className="flex items-center justify-between">
          <SectionLabel>Test action</SectionLabel>
          <Button size="sm" variant="outline" onClick={runTest} disabled={testing}>
            {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} Test Action
          </Button>
        </div>
        {test ? (
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <p className="mb-1 text-xs text-muted-foreground">Request</p>
              <CodeBlock code={`${a.method} ${a.endpoint}${hasBody && a.body.trim() ? `\n\n${a.body}` : ""}`} />
            </div>
            <div>
              <p className="mb-1 text-xs text-muted-foreground">
                Response · <span className="font-medium text-success">{test.status} OK</span> · {test.ms} ms
              </p>
              <CodeBlock code={JSON.stringify(test.body, null, 2)} />
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Sends a simulated request and shows the response.</p>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button onClick={save}>Save action</Button>
      </div>
    </div>
  );
}

export function HttpActionBuilder({
  actions,
  baseUrl,
  authLabel,
  onChange,
}: {
  actions: HttpAction[];
  baseUrl: string;
  authLabel: string;
  onChange: (a: HttpAction[]) => void;
}) {
  const [editing, setEditing] = useState<HttpAction | null>(null);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">Define API Actions</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            HTTP APIs don't advertise tools, so each action is defined manually. Every action becomes a tool workflows can call.
          </p>
        </div>
        <Button size="sm" onClick={() => setEditing(blank())}>
          <Plus className="h-4 w-4" /> Add Action
        </Button>
      </div>

      {editing ? (
        <ActionForm
          key={editing.id}
          initial={editing}
          baseUrl={baseUrl}
          authLabel={authLabel}
          onCancel={() => setEditing(null)}
          onSave={(a) => {
            onChange(actions.some((x) => x.id === a.id) ? actions.map((x) => (x.id === a.id ? a : x)) : [...actions, a]);
            setEditing(null);
          }}
        />
      ) : null}

      <div className="space-y-2">
        {actions.length === 0 && !editing ? (
          <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No actions yet. Add one, or pick a demo preset in Basic Configuration.
          </p>
        ) : null}
        {actions.map((a) => (
          <div key={a.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3.5">
            <MetaBadge className="w-16 justify-center font-mono">{a.method}</MetaBadge>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{a.name}</p>
              <p className="truncate font-mono text-xs text-muted-foreground">{a.endpoint}</p>
            </div>
            <div className="hidden gap-1.5 sm:flex">
              <OperationBadge type={a.operationType} />
              <RiskBadge risk={a.riskLevel} />
            </div>
            <Button size="icon" variant="ghost" aria-label={`Edit ${a.name}`} onClick={() => setEditing(a)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" aria-label={`Delete ${a.name}`} onClick={() => onChange(actions.filter((x) => x.id !== a.id))}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
