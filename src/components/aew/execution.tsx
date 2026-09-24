import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Play, RotateCw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ExecutionResult, McpTool } from "@/lib/aew/types";
import { mockToolResponse } from "@/lib/aew/demo";
import { CodeBlock, Field, InfoCallout, OperationBadge, RiskBadge, SectionLabel, Timeline } from "./primitives";
import { NativeSelect, inputCls } from "./common";

type Scenario = "success" | "401" | "403" | "404" | "429" | "500" | "timeout";

const scenarios: Array<{ value: Scenario; label: string }> = [
  { value: "success", label: "Success" },
  { value: "401", label: "401 Unauthorized" },
  { value: "403", label: "403 Forbidden" },
  { value: "404", label: "404 Not Found" },
  { value: "429", label: "429 Rate Limited" },
  { value: "500", label: "500 Server Error" },
  { value: "timeout", label: "Timeout" },
];

const errors: Record<Exclude<Scenario, "success">, { code: number | null; title: string; body: string; hint: string; failAt: number }> = {
  "401": { code: 401, title: "Authentication failed", body: "The access token was rejected or has expired.", hint: "Re-authenticate the connector to obtain a fresh token.", failAt: 3 },
  "403": { code: 403, title: "Permission denied", body: "The credential is valid but lacks the scope required for this tool.", hint: "Grant the missing scope (e.g. write access) in Authentication, then retry.", failAt: 3 },
  "404": { code: 404, title: "Resource not found", body: "The external system could not find the requested resource.", hint: "Check the arguments (e.g. issue key or project) and try again.", failAt: 4 },
  "429": { code: 429, title: "Rate limited", body: "The external system is throttling requests from this connector.", hint: "AEW will back off and retry automatically.", failAt: 4 },
  "500": { code: 500, title: "External server error", body: "The external system returned an internal error.", hint: "This is usually transient. Retry, or check the provider's status page.", failAt: 4 },
  timeout: { code: null, title: "Request timed out", body: "No response was received within 30 seconds.", hint: "Verify the endpoint is reachable, or increase the timeout for this tool.", failAt: 4 },
};

const STEPS = ["Tool selected", "Arguments validated", "Authentication attached", "Tool invoked", "Response received"];

export function ToolExecutionPanel({
  tools,
  authLabel,
  onResult,
  onReauthenticate,
}: {
  tools: McpTool[];
  authLabel: string;
  onResult?: (r: ExecutionResult) => void;
  onReauthenticate?: () => void;
}) {
  const [toolName, setToolName] = useState("");
  const [args, setArgs] = useState<Record<string, string>>({});
  const [errorsMap, setErrorsMap] = useState<Record<string, string>>({});
  const [scenario, setScenario] = useState<Scenario>("success");
  const [progress, setProgress] = useState(-1);
  const [failed, setFailed] = useState<number | null>(null);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [countdown, setCountdown] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const tool = useMemo(() => tools.find((t) => t.name === toolName) ?? null, [tools, toolName]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pick = (name: string) => {
    setToolName(name);
    const t = tools.find((x) => x.name === name);
    const init: Record<string, string> = {};
    if (t) for (const [k, p] of Object.entries(t.inputSchema.properties)) init[k] = p.default !== undefined ? String(p.default) : p.enum?.[0] ?? "";
    setArgs(init);
    setErrorsMap({});
    setResult(null);
    setProgress(-1);
    setFailed(null);
  };

  const run = (forced?: Scenario) => {
    if (!tool) return;
    const errs: Record<string, string> = {};
    for (const r of tool.inputSchema.required) if (!args[r]?.trim()) errs[r] = "Required";
    for (const [k, p] of Object.entries(tool.inputSchema.properties))
      if ((p.type === "number" || p.type === "integer") && args[k] && Number.isNaN(Number(args[k]))) errs[k] = "Must be a number";
    setErrorsMap(errs);
    if (Object.keys(errs).length) return;

    const sc = forced ?? scenario;
    const err = sc === "success" ? null : errors[sc];
    const typed: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(args)) {
      if (v === "") continue;
      const t = tool.inputSchema.properties[k]?.type;
      typed[k] = t === "number" || t === "integer" ? Number(v) : v;
    }
    timers.current.forEach(clearTimeout);
    setResult(null);
    setFailed(null);
    setProgress(0);
    const last = err ? err.failAt : STEPS.length;
    for (let i = 1; i <= last; i++) {
      timers.current.push(
        setTimeout(() => {
          if (err && i === err.failAt) {
            setFailed(i - (err.failAt === 4 ? 1 : 0));
            const r: ExecutionResult = {
              id: crypto.randomUUID(),
              toolName: tool.name,
              toolLabel: tool.label,
              status: "error",
              statusCode: err.code,
              durationMs: sc === "timeout" ? 30000 : 180 + Math.round(Math.random() * 200),
              args: typed,
              response: { error: { code: err.code ?? "ETIMEDOUT", message: err.body } },
              timestamp: new Date().toISOString(),
              note: sc,
            };
            setResult(r);
            onResult?.(r);
          } else {
            setProgress(i);
            if (i === STEPS.length) {
              const r: ExecutionResult = {
                id: crypto.randomUUID(),
                toolName: tool.name,
                toolLabel: tool.label,
                status: "success",
                statusCode: 200,
                durationMs: 240 + Math.round(Math.random() * 260),
                args: typed,
                response: mockToolResponse(tool.name, typed),
                timestamp: new Date().toISOString(),
                note: forced === "success" && scenario === "429" ? "Rate limited → retried → success" : undefined,
              };
              setResult(r);
              onResult?.(r);
            }
          }
        }, i * 380),
      );
    }
  };

  const retryIn2 = () => {
    setCountdown(2);
    timers.current.push(setTimeout(() => setCountdown(1), 1000));
    timers.current.push(
      setTimeout(() => {
        setCountdown(0);
        run("success");
      }, 2000),
    );
  };

  const running = progress >= 0 && !result;
  const timeline = STEPS.map((label, i) => {
    let state: "done" | "active" | "pending" | "error" = "pending";
    if (failed !== null && i === failed) state = "error";
    else if (failed !== null && i > failed) state = "pending";
    else if (i < progress || (i === progress && (result || i === 0))) state = "done";
    else if (i === progress + 1 && running) state = "active";
    if (i === 0 && progress >= 0) state = "done";
    const detail = i === 2 && state === "done" ? authLabel : undefined;
    return { label, state, detail };
  });
  const err = result?.status === "error" && result.note ? errors[result.note as Exclude<Scenario, "success">] : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-4">
        <Field label="Tool" hint="Only tools enabled on this connector can be invoked.">
          <NativeSelect
            ariaLabel="Select a tool to test"
            value={toolName}
            onChange={pick}
            options={[{ value: "", label: "Select a tool…" }, ...tools.map((t) => ({ value: t.name, label: `${t.label} (${t.name})` }))]}
          />
        </Field>

        {tool ? (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              <OperationBadge type={tool.operationType} />
              <RiskBadge risk={tool.riskLevel} />
            </div>
            {tool.operationType !== "read" ? (
              <InfoCallout tone="warning" title="This tool modifies data">
                In production, write tools can require human approval before running. The demo runs it against mock data.
              </InfoCallout>
            ) : null}
            <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
              <SectionLabel>Arguments · generated from input schema</SectionLabel>
              {Object.entries(tool.inputSchema.properties).map(([key, p]) => {
                const req = tool.inputSchema.required.includes(key);
                const v = args[key] ?? "";
                const set = (val: string) => setArgs((a) => ({ ...a, [key]: val }));
                return (
                  <Field key={key} label={key} required={req} helper={`${p.type}${p.description ? ` · ${p.description}` : ""}`} error={errorsMap[key]}>
                    {p.enum ? (
                      <NativeSelect ariaLabel={key} value={v} onChange={set} options={[...(req ? [] : [{ value: "", label: "—" }]), ...p.enum.map((e) => ({ value: e, label: e }))]} />
                    ) : key === "description" || key === "comment" || key === "body" ? (
                      <Textarea aria-label={key} value={v} onChange={(e) => set(e.target.value)} rows={3} />
                    ) : (
                      <input
                        aria-label={key}
                        className={inputCls}
                        type={p.type === "number" || p.type === "integer" ? "number" : "text"}
                        value={v}
                        onChange={(e) => set(e.target.value)}
                      />
                    )}
                  </Field>
                );
              })}
              {Object.keys(tool.inputSchema.properties).length === 0 ? (
                <p className="text-xs text-muted-foreground">This tool takes no arguments.</p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-48">
                <Field label="Simulate response" hint="Demo only: force an error to see how AEW surfaces it.">
                  <NativeSelect ariaLabel="Simulate response" value={scenario} onChange={(v) => setScenario(v as Scenario)} options={scenarios} />
                </Field>
              </div>
              <Button onClick={() => run()} disabled={running || countdown > 0}>
                {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                Run Tool
              </Button>
            </div>
          </>
        ) : (
          <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            Choose a tool — its input form is built from the tool's schema.
          </p>
        )}
      </div>

      <div className="space-y-4">
        {progress < 0 ? (
          <div className="flex h-full min-h-48 items-center justify-center rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            Execution details appear here.
          </div>
        ) : (
          <>
            <div className="rounded-lg border border-border bg-card p-4">
              <SectionLabel>Execution timeline</SectionLabel>
              <div className="mt-3">
                <Timeline items={timeline} />
              </div>
            </div>
            {result ? (
              <div className="space-y-3 rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  {result.status === "success" ? (
                    <CheckCircle2 className="h-5 w-5 text-success" />
                  ) : (
                    <XCircle className="h-5 w-5 text-destructive" />
                  )}
                  <p className="text-sm font-semibold text-foreground">
                    {result.status === "success" ? "Tool invoked successfully" : err?.title}
                  </p>
                  <span className="ml-auto font-mono text-xs text-muted-foreground">
                    {result.statusCode ?? "—"} · {result.durationMs.toLocaleString()} ms
                  </span>
                </div>
                {result.note && result.status === "success" ? (
                  <p className="text-xs text-muted-foreground">{result.note}</p>
                ) : null}
                {err ? (
                  <InfoCallout tone="danger" title={err.body}>
                    <span>{err.hint}</span>
                    <div className="mt-2 flex gap-2">
                      {result.note === "401" ? (
                        <Button size="sm" variant="outline" onClick={() => { onReauthenticate?.(); run("success"); }}>
                          Re-authenticate
                        </Button>
                      ) : result.note === "429" ? (
                        <Button size="sm" variant="outline" onClick={retryIn2} disabled={countdown > 0}>
                          <RotateCw className="h-3.5 w-3.5" />
                          {countdown > 0 ? `Retrying in ${countdown}s…` : "Retry in 2 seconds"}
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => run()}>
                          <RotateCw className="h-3.5 w-3.5" /> Retry
                        </Button>
                      )}
                    </div>
                  </InfoCallout>
                ) : null}
                <div>
                  <SectionLabel>Arguments</SectionLabel>
                  <CodeBlock className="mt-1.5" code={JSON.stringify(result.args, null, 2)} />
                </div>
                <div>
                  <SectionLabel>Response</SectionLabel>
                  <CodeBlock className="mt-1.5" code={JSON.stringify(result.response, null, 2)} />
                </div>
              </div>
            ) : (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Invoking {tool?.name}…
              </p>
            )}
            {result?.status === "error" && result.note === "429" && countdown > 0 ? (
              <p className="flex items-center gap-1.5 text-xs text-warning"><AlertTriangle className="h-3.5 w-3.5" /> Backing off before retry</p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
