import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CodeBlock, SectionLabel } from "./primitives";

const diagram = `                 AI Agent
                    |
              AEW Workflow
                    |
            Custom Connector
                    |
       +------------+------------+
       |                         |
    HTTP API                MCP Server
       |                         |
 Authentication            Tool Discovery
       |                         |
 External System           Selected Tools
                                 |
                          External Systems`;

const steps = [
  ["1. Connect", "AEW connects to the external HTTP API or MCP server endpoint."],
  ["2. Authenticate", "AEW uses the configured authentication method to obtain access."],
  [
    "3. Discover / define capabilities",
    "MCP servers advertise tools with descriptions and input schemas. HTTP APIs use actions you configure.",
  ],
  ["4. Select", "Administrators choose which capabilities workflows are allowed to access."],
  ["5. Execute", "AI agents invoke only the selected tools through AEW, with observable status and errors."],
];

export function ArchitectureDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>How Custom Connectors work</DialogTitle>
          <DialogDescription>
            The path from an AI agent invocation to the external system.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          <CodeBlock code={diagram} />
          <div className="space-y-3">
            <SectionLabel>Lifecycle</SectionLabel>
            {steps.map(([title, body]) => (
              <div key={title} className="rounded-lg border border-border bg-card p-3.5">
                <p className="text-sm font-medium text-foreground">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
          <p className="rounded-lg border border-border bg-muted/50 p-3.5 text-xs leading-relaxed text-muted-foreground">
            Custom connectors make external capabilities reusable across AI workflows without requiring every
            integration to be built as a native AEW connector.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
