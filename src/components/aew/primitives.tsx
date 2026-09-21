import { Check, Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { OperationType, RiskLevel } from "@/lib/aew/types";

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
      {children}
    </p>
  );
}

export function Field({
  label,
  helper,
  error,
  required,
  children,
  hint,
}: {
  label: string;
  helper?: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <label className="text-sm font-medium text-foreground">
          {label}
          {required ? <span className="ml-0.5 text-destructive">*</span> : null}
        </label>
        {hint ? <InfoTip text={hint} /> : null}
      </div>
      {children}
      {error ? (
        <p className="text-xs font-medium text-destructive">{error}</p>
      ) : helper ? (
        <p className="text-xs leading-relaxed text-muted-foreground">{helper}</p>
      ) : null}
    </div>
  );
}

export function InfoTip({ text }: { text: string }) {
  return (
    <TooltipProvider delayDuration={120}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" aria-label="More information" className="text-muted-foreground/70 hover:text-foreground">
            <Info className="h-3.5 w-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs text-xs leading-relaxed">{text}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function InfoCallout({
  title,
  children,
  tone = "info",
  icon,
}: {
  title?: string;
  children: ReactNode;
  tone?: "info" | "success" | "warning" | "danger";
  icon?: ReactNode;
}) {
  const tones = {
    info: "border-border bg-muted/50 text-foreground",
    success: "border-success/30 bg-success/10 text-foreground",
    warning: "border-warning/35 bg-warning/10 text-foreground",
    danger: "border-destructive/30 bg-destructive/10 text-foreground",
  } as const;
  return (
    <div className={cn("flex gap-3 rounded-lg border p-3.5", tones[tone])}>
      <div className="mt-0.5 shrink-0 text-muted-foreground">{icon ?? <Info className="h-4 w-4" />}</div>
      <div className="space-y-1">
        {title ? <p className="text-sm font-medium leading-none">{title}</p> : null}
        <div className="text-xs leading-relaxed text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}

const pill =
  "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide";

export function OperationBadge({ type }: { type: OperationType }) {
  const map: Record<OperationType, string> = {
    read: "border-info/30 bg-info/10 text-info",
    write: "border-warning/35 bg-warning/10 text-warning-foreground",
    destructive: "border-destructive/30 bg-destructive/10 text-destructive",
  };
  return <span className={cn(pill, map[type])}>{type}</span>;
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  const map: Record<RiskLevel, string> = {
    low: "border-success/30 bg-success/10 text-success",
    medium: "border-warning/35 bg-warning/10 text-warning-foreground",
    high: "border-destructive/30 bg-destructive/10 text-destructive",
    critical: "border-destructive/50 bg-destructive/15 text-destructive",
  };
  return <span className={cn(pill, map[risk])}>{risk} risk</span>;
}

export function MetaBadge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn(pill, "border-border bg-muted text-muted-foreground", className)}>{children}</span>;
}

export function StatusDot({ status }: { status: "connected" | "draft" | "error" }) {
  const map = {
    connected: ["bg-success", "Connected"],
    draft: ["bg-muted-foreground/50", "Draft"],
    error: ["bg-destructive", "Error"],
  } as const;
  const [dot, label] = map[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
      <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}

export function StepIndicator({
  steps,
  current,
  onSelect,
}: {
  steps: string[];
  current: number;
  onSelect?: (i: number) => void;
}) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-2">
      {steps.map((label, i) => {
        const state = i < current ? "done" : i === current ? "active" : "todo";
        return (
          <li key={label} className="flex items-center gap-2">
            <button
              type="button"
              disabled={!onSelect || i > current}
              onClick={() => onSelect?.(i)}
              className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                state === "active" && "border-primary bg-primary/10 text-primary",
                state === "done" && "border-success/40 bg-success/10 text-success hover:bg-success/15",
                state === "todo" && "border-border bg-card text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "flex h-4.5 w-4.5 items-center justify-center rounded-full text-[10px] font-semibold",
                  state === "active" && "bg-primary text-primary-foreground",
                  state === "done" && "bg-success text-white",
                  state === "todo" && "bg-muted text-muted-foreground",
                )}
              >
                {state === "done" ? <Check className="h-3 w-3" /> : i + 1}
              </span>
              {label}
            </button>
            {i < steps.length - 1 ? <span className="h-px w-5 bg-border" /> : null}
          </li>
        );
      })}
    </ol>
  );
}

export function CodeBlock({ code, className }: { code: string; className?: string }) {
  return (
    <pre
      className={cn(
        "overflow-x-auto rounded-lg border border-border bg-code p-3.5 font-mono text-xs leading-relaxed text-code-foreground",
        className,
      )}
    >
      <code>{code}</code>
    </pre>
  );
}

export function KeyValue({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="text-sm font-medium text-foreground">{value}</div>
    </div>
  );
}

export function DemoBadge({ label = "Demo environment" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-warning/40 bg-warning/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warning-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-warning" />
      {label}
    </span>
  );
}

export function Timeline({
  items,
}: {
  items: Array<{ label: string; state: "done" | "active" | "pending" | "error"; detail?: string }>;
}) {
  return (
    <ol className="space-y-0">
      {items.map((item, i) => (
        <li key={item.label} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full border text-[10px]",
                item.state === "done" && "border-success bg-success text-white",
                item.state === "active" && "border-primary bg-primary/10 text-primary",
                item.state === "pending" && "border-border bg-card text-muted-foreground",
                item.state === "error" && "border-destructive bg-destructive text-white",
              )}
            >
              {item.state === "done" ? <Check className="h-3 w-3" /> : item.state === "error" ? "!" : i + 1}
            </span>
            {i < items.length - 1 ? <span className="my-0.5 w-px flex-1 bg-border" /> : null}
          </div>
          <div className="pb-4">
            <p
              className={cn(
                "text-sm",
                item.state === "pending" ? "text-muted-foreground" : "font-medium text-foreground",
              )}
            >
              {item.label}
            </p>
            {item.detail ? <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
