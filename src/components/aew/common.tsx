import { cn } from "@/lib/utils";
import type { Connector, HttpAction, McpTool, ToolInputSchema } from "@/lib/aew/types";

export const inputCls =
  "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:opacity-60";

export function NativeSelect({
  value,
  onChange,
  options,
  className,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(inputCls, "pr-8", className)}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

const palette: Record<string, string> = {
  j: "bg-primary text-primary-foreground",
  s: "bg-foreground text-background",
  a: "bg-destructive/85 text-primary-foreground",
};

export function ConnectorIcon({ name, iconUrl, size = "md" }: { name: string; iconUrl?: string; size?: "sm" | "md" | "lg" }) {
  const dim = size === "lg" ? "h-12 w-12 text-lg" : size === "sm" ? "h-7 w-7 text-xs" : "h-10 w-10 text-sm";
  if (iconUrl) {
    return <img src={iconUrl} alt="" className={cn(dim, "rounded-lg border border-border object-cover")} />;
  }
  const letter = (name.trim()[0] ?? "C").toLowerCase();
  return (
    <span
      className={cn(
        dim,
        "flex shrink-0 items-center justify-center rounded-lg font-semibold",
        palette[letter] ?? "bg-muted text-foreground border border-border",
      )}
    >
      {letter.toUpperCase()}
    </span>
  );
}

export function slugify(v: string) {
  return v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function relTime(iso: string | null) {
  if (!iso) return "Never";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}

/** HTTP actions are exposed to workflows the same way MCP tools are — as schema-described tools. */
export function actionToTool(a: HttpAction): McpTool {
  const schema: ToolInputSchema = { type: "object", properties: {}, required: [] };
  for (const p of a.params) {
    schema.properties[p.name] = { type: p.type, description: `${p.location} parameter` };
    if (p.required) schema.required.push(p.name);
  }
  return {
    name: a.key,
    label: a.name,
    description: `${a.method} ${a.endpoint} — ${a.description}`,
    operationType: a.operationType,
    riskLevel: a.riskLevel,
    inputSchema: schema,
  };
}

export function exposedTools(c: Pick<Connector, "connectionType" | "tools" | "selectedTools" | "actions">): McpTool[] {
  if (c.connectionType === "http") return c.actions.map(actionToTool);
  return c.tools.filter((t) => c.selectedTools.includes(t.name));
}
