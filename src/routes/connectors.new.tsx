import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/aew/shell";
import { ConnectorWizard } from "@/components/aew/wizard";

export const Route = createFileRoute("/connectors/new")({
  head: () => ({
    meta: [
      { title: "Create Custom Connector — AEW" },
      { name: "description", content: "Configure a connection, authentication and tools for a new AEW connector." },
      { property: "og:title", content: "Create Custom Connector — AEW" },
      { property: "og:description", content: "Configure a connection, authentication and tools for a new AEW connector." },
    ],
  }),
  component: () => (
    <AppShell breadcrumb={[{ label: "Connectors", to: "/" }, { label: "Create Custom Connector" }]}>
      <ConnectorWizard />
    </AppShell>
  ),
});
