from pathlib import Path

readme = """# Custom Connectors for AI Workflows

**A product prototype for connecting external APIs and MCP servers to AI agents.**

Custom Connectors explores how an enterprise AI platform can let teams connect the systems they already use, choose which capabilities AI agents can access, and make those capabilities available inside automated workflows.

Instead of building every integration as a separate, platform-specific feature, teams can configure a reusable connector for an external service.

**Live demo:** https://custom-mcp-connector.lovable.app

---

## The problem this solves

AI agents can reason, plan, and complete multi-step tasks, but they often need information or actions from other systems to do useful work.

For example, an agent handling a project-management task might need to:

- Search Jira for open issues.
- Retrieve the details of a specific issue.
- Create or update an issue.
- Add a comment or move an issue to another status.

Without a way to connect to those systems, the agent cannot perform those actions. And if every external service needs a separate, custom-built integration, adding new tools can take engineering time and make integrations harder to manage.

Custom Connectors explores a more reusable approach: configure a connection once, define or discover its available capabilities, and make selected capabilities available to AI workflows.

## How it works

The connector setup follows a clear sequence.

1. **Configure the connection.** Give the connector a name, choose the connection type, and provide the service endpoint.
2. **Set up authentication.** Choose how the external service should be accessed, such as an API key, bearer token, Basic Authentication, or OAuth 2.0.
3. **Discover or define capabilities.** For an MCP server, retrieve its advertised tools. For an HTTP API, define the actions the platform can call.
4. **Choose tool access.** Select which tools or actions should be exposed to workflows.
5. **Review and test.** Check the configuration, inspect tool inputs, and test how a tool invocation behaves.
6. **Save the connector.** Make the configured capabilities available for use in AI workflows.

This separates three important concerns: connecting to a service, authenticating with it, and deciding what an AI workflow is allowed to do.

## MCP servers and HTTP APIs

The prototype supports two ways to connect external systems.

### MCP server

The Model Context Protocol (MCP) provides a standard way for an AI application to communicate with external tools and context providers.

In the MCP flow, the platform connects to an MCP server and discovers the tools that the server advertises. Each tool has a name, description, and input schema. The platform can display those details so a user can understand what a tool does and what information it requires.

For example, a Jira MCP server might advertise tools such as:

- `search_issues` to find issues using JQL.
- `get_issue` to retrieve an issue.
- `create_issue` to create a new issue.
- `update_issue` to change issue details.
- `add_comment` to add a comment.
- `transition_issue` to change an issue's workflow status.

The user can inspect the tool schemas and select which tools should be available to workflows.

### HTTP API

Not every service provides an MCP server. The HTTP API flow therefore allows a user to define actions directly.

An action includes details such as its name, description, HTTP method, endpoint, parameters, and request body. Authentication is configured separately and applied to the request.

This gives the connector model a way to support both MCP-based integrations and services that expose conventional REST APIs.

## Access control and safe tool use

Connecting a service does not mean an AI agent should automatically receive access to every operation it supports.

The prototype makes tool selection a separate step. A user can inspect the available tools and choose which ones a connector exposes to workflows.

It also distinguishes between read and write operations and displays risk indicators. For example, searching for an issue is a read operation, while creating or updating an issue changes data in the external system.

This reflects an important product consideration for enterprise AI: teams need to control which actions agents can take, not only which systems they can reach.

The prototype also keeps authentication configuration separate from the tool definitions and avoids displaying saved secrets in the connector detail view.

## Inspecting and testing tools

Each discovered tool has an input schema that describes the arguments it accepts. The prototype uses that schema to show the tool's fields and build a test form.

For example, `search_issues` accepts a JQL query and a maximum result count. A user can enter those values, run a simulated invocation, and inspect the arguments and response.

The test experience also demonstrates common failure states, including:

- `401 Unauthorized` when authentication fails.
- `403 Forbidden` when the credentials do not have permission.
- `404 Not Found` when a resource cannot be found.
- `429 Rate Limited` when a service limits requests.
- `500 Server Error` and request timeouts.

These states help explain what users and product teams need to understand when an agent depends on an external service.

## Why this matters for agentic AI

Tool access is a key part of turning an AI assistant into an agent that can take action.

A model may be able to understand a request and decide what should happen next. But to complete the task, it needs access to the relevant systems and a defined way to call their capabilities.

A connector layer sits between the AI workflow and external services:

```text
AI Agent
   |
   v
AEW Workflow
   |
   v
Custom Connector
   |
   +--------------------+
   |                    |
   v                    v
MCP Server           HTTP API
   |                    |
   v                    v
Discovered Tools     Configured Actions
   |                    |
   +----------+---------+
              |
              v
       External Systems
```

This approach makes integrations reusable across workflows. It also gives the platform a place to manage authentication, tool availability, input definitions, and execution feedback.

## What this project demonstrates

From a product perspective, this work explores how to turn a technical integration capability into a workflow that an enterprise user can understand and manage.

It brings together several product decisions:

- **Integration flexibility:** supporting both MCP servers and conventional HTTP APIs.
- **Usable configuration:** guiding users through connection, authentication, capability setup, and testing.
- **Tool governance:** letting users choose which discovered capabilities workflows can access.
- **Schema-driven interaction:** using tool input definitions to explain required fields and generate test forms.
- **Execution visibility:** showing invocation steps, responses, and common error states.
- **Credential handling:** treating authentication details separately from connector metadata.

For an AI product team, these are practical parts of building agentic systems that can interact with enterprise software in a controlled and understandable way.

## Demo scope and limitations

This repository contains an **interactive frontend prototype**, not a production integration service.

The prototype uses mock data to demonstrate the product experience. Jira, Asana, Slack, generic MCP discovery, OAuth authorization, HTTP requests, and tool execution are simulated. It does not connect to real external accounts or execute real operations against those services.

This distinction is intentional: the prototype is designed to make the product flow and interaction model easy to explore without requiring external credentials.

## Technology

- React
- TypeScript
- Vite
- Tailwind CSS

## Run locally

You need Node.js and npm installed.

```bash
git clone https://github.com/03Devansh/custom-mcp-connector.git
cd custom-mcp-connector
npm install
npm run dev
```

Open the local URL printed by Vite in your terminal.

---

*Built as a product prototype for Custom Connectors in AEW (Agentic Execution Workflows), an AI workflow automation platform.*
"""

path = Path("/mnt/data/README.md")
path.write_text(readme, encoding="utf-8")
print(f"Created {path}")
