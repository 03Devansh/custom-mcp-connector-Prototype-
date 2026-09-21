import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { McpTool } from "@/lib/aew/types";
import { CodeBlock, InfoTip, MetaBadge, OperationBadge, RiskBadge, SectionLabel } from "./primitives";

export function ToolDetailDrawer({
  tool,
  onOpenChange,
}: {
  tool: McpTool | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={!!tool} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto sm:max-w-lg"
      >
        {tool ? (
          <>
            <SheetHeader className="space-y-2">
              <SheetTitle className="text-lg">{tool.label}</SheetTitle>
              <SheetDescription className="font-mono text-xs">{tool.name}</SheetDescription>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <OperationBadge type={tool.operationType} />
                <RiskBadge risk={tool.riskLevel} />
                {tool.idempotent ? <MetaBadge>idempotent</MetaBadge> : null}
              </div>
            </SheetHeader>
            <div className="space-y-6 px-4 pb-8">
              <p className="text-sm leading-relaxed text-muted-foreground">{tool.description}</p>

              {tool.riskLevel === "high" || tool.riskLevel === "critical" ? (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs leading-relaxed text-foreground">
                  <span className="font-medium">Human approval recommended.</span> This tool can permanently
                  change or remove data in the external system.
                </div>
              ) : null}

              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <SectionLabel>Input schema</SectionLabel>
                  <InfoTip text="Input schema tells the AI and AEW exactly what arguments this tool accepts." />
                </div>
                <div className="divide-y divide-border rounded-lg border border-border">
                  {Object.entries(tool.inputSchema.properties).map(([name, prop]) => {
                    const required = tool.inputSchema.required.includes(name);
                    return (
                      <div key={name} className="space-y-1.5 p-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <code className="font-mono text-sm font-medium text-foreground">{name}</code>
                          <MetaBadge>{prop.type}</MetaBadge>
                          <MetaBadge
                            className={
                              required ? "border-primary/30 bg-primary/10 text-primary" : undefined
                            }
                          >
                            {required ? "required" : "optional"}
                          </MetaBadge>
                        </div>
                        {prop.description ? (
                          <p className="text-xs text-muted-foreground">{prop.description}</p>
                        ) : null}
                        {prop.enum ? (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {prop.enum.map((v) => (
                              <span
                                key={v}
                                className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                              >
                                {v}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <SectionLabel>JSON Schema</SectionLabel>
                <CodeBlock code={JSON.stringify(tool.inputSchema, null, 2)} />
              </div>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
