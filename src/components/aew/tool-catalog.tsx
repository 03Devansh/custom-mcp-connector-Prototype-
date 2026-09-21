import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import type { McpTool } from "@/lib/aew/types";
import { InfoCallout, MetaBadge, OperationBadge, RiskBadge } from "./primitives";

export function ToolCard({
  tool,
  selected,
  onToggle,
  onViewSchema,
}: {
  tool: McpTool;
  selected: boolean;
  onToggle: () => void;
  onViewSchema: () => void;
}) {
  return (
    <div
      className={`flex gap-3 rounded-xl border p-4 transition-colors ${
        selected ? "border-primary/40 bg-primary/[0.03]" : "border-border bg-card hover:border-border/80"
      }`}
    >
      <Checkbox checked={selected} onCheckedChange={onToggle} className="mt-1" aria-label={`Select ${tool.label}`} />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-foreground">{tool.label}</p>
          <code className="font-mono text-xs text-muted-foreground">{tool.name}</code>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{tool.description}</p>
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <OperationBadge type={tool.operationType} />
          <RiskBadge risk={tool.riskLevel} />
          {tool.idempotent ? <MetaBadge>idempotent</MetaBadge> : null}
          {tool.riskLevel === "high" || tool.riskLevel === "critical" ? (
            <span className="text-[11px] font-medium text-destructive">Human approval recommended</span>
          ) : null}
        </div>
      </div>
      <Button variant="ghost" size="sm" className="shrink-0 self-start text-xs" onClick={onViewSchema}>
        View schema
      </Button>
    </div>
  );
}

export function ToolCatalog({
  serverName,
  tools,
  selected,
  onToggle,
  onSelectAll,
  onClearAll,
  onViewSchema,
}: {
  serverName: string;
  tools: McpTool[];
  selected: string[];
  onToggle: (name: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  onViewSchema: (tool: McpTool) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Tools discovered from {serverName}</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          These capabilities were advertised by the connected MCP server.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5">
        <p className="text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{tools.length} tools discovered</span> · Selected:{" "}
          {selected.length} of {tools.length}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-7 text-xs" onClick={onSelectAll}>
            Select all
          </Button>
          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onClearAll}>
            Clear all
          </Button>
        </div>
      </div>

      <div className="space-y-2.5">
        {tools.map((tool) => (
          <ToolCard
            key={tool.name}
            tool={tool}
            selected={selected.includes(tool.name)}
            onToggle={() => onToggle(tool.name)}
            onViewSchema={() => onViewSchema(tool)}
          />
        ))}
      </div>

      <InfoCallout title="Tool access">
        Select only the tools this connector should expose to workflows. Limiting the tool set reduces
        unnecessary capabilities and gives administrators greater control over what an AI agent can invoke.
      </InfoCallout>
    </div>
  );
}
