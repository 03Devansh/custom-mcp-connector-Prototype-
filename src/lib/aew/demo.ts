import type {
  Connector,
  HttpAction,
  McpServerProfile,
  McpTool,
} from "./types";
import { emptyAuth } from "./types";

const str = (description: string, extra?: Partial<{ enum: string[] }>) => ({
  type: "string",
  description,
  ...(extra?.enum ? { enum: extra.enum } : {}),
});

export const jiraTools: McpTool[] = [
  {
    name: "search_issues",
    label: "Search Issues",
    description: "Search Jira issues using JQL and optional filters.",
    operationType: "read",
    riskLevel: "low",
    idempotent: true,
    inputSchema: {
      type: "object",
      properties: {
        jql: str("JQL query, e.g. project = PROJ AND status = Open"),
        max_results: { type: "number", description: "Maximum issues to return", default: 10 },
      },
      required: ["jql"],
    },
  },
  {
    name: "get_issue",
    label: "Get Issue",
    description: "Retrieve details for a specific Jira issue.",
    operationType: "read",
    riskLevel: "low",
    idempotent: true,
    inputSchema: {
      type: "object",
      properties: { issue_key: str("Issue key, e.g. PROJ-101") },
      required: ["issue_key"],
    },
  },
  {
    name: "create_issue",
    label: "Create Issue",
    description: "Create a new issue in a Jira project.",
    operationType: "write",
    riskLevel: "medium",
    inputSchema: {
      type: "object",
      properties: {
        project_key: str("Jira project key, e.g. PROJ"),
        summary: str("Short title of the issue"),
        description: str("Detailed description"),
        issue_type: str("Type of issue", { enum: ["Bug", "Task", "Story", "Epic"] }),
        priority: str("Issue priority", { enum: ["Low", "Medium", "High", "Highest"] }),
      },
      required: ["project_key", "summary", "issue_type"],
    },
  },
  {
    name: "update_issue",
    label: "Update Issue",
    description: "Update fields on an existing Jira issue.",
    operationType: "write",
    riskLevel: "medium",
    idempotent: true,
    inputSchema: {
      type: "object",
      properties: {
        issue_key: str("Issue key, e.g. PROJ-101"),
        summary: str("Updated title"),
        description: str("Updated description"),
        priority: str("Issue priority", { enum: ["Low", "Medium", "High", "Highest"] }),
        assignee: str("Account id or username of the assignee"),
      },
      required: ["issue_key"],
    },
  },
  {
    name: "add_comment",
    label: "Add Comment",
    description: "Add a comment to an existing Jira issue.",
    operationType: "write",
    riskLevel: "medium",
    inputSchema: {
      type: "object",
      properties: { issue_key: str("Issue key"), comment: str("Comment body") },
      required: ["issue_key", "comment"],
    },
  },
  {
    name: "transition_issue",
    label: "Transition Issue",
    description: "Move an issue to another workflow status.",
    operationType: "write",
    riskLevel: "medium",
    inputSchema: {
      type: "object",
      properties: {
        issue_key: str("Issue key"),
        transition: str("Target status", { enum: ["To Do", "In Progress", "In Review", "Done"] }),
      },
      required: ["issue_key", "transition"],
    },
  },
  {
    name: "delete_issue",
    label: "Delete Issue",
    description: "Permanently delete a Jira issue.",
    operationType: "destructive",
    riskLevel: "high",
    inputSchema: {
      type: "object",
      properties: { issue_key: str("Issue key") },
      required: ["issue_key"],
    },
  },
];

const asanaTools: McpTool[] = [
  {
    name: "search_tasks",
    label: "Search Tasks",
    description: "Search tasks across a workspace using filters.",
    operationType: "read",
    riskLevel: "low",
    idempotent: true,
    inputSchema: {
      type: "object",
      properties: { query: str("Free text query"), workspace: str("Workspace id") },
      required: ["query"],
    },
  },
  {
    name: "get_task",
    label: "Get Task",
    description: "Retrieve a single task with its fields.",
    operationType: "read",
    riskLevel: "low",
    idempotent: true,
    inputSchema: { type: "object", properties: { task_id: str("Task id") }, required: ["task_id"] },
  },
  {
    name: "create_task",
    label: "Create Task",
    description: "Create a task inside a project.",
    operationType: "write",
    riskLevel: "medium",
    inputSchema: {
      type: "object",
      properties: {
        project_id: str("Project id"),
        name: str("Task name"),
        notes: str("Task notes"),
        due_on: str("Due date, YYYY-MM-DD"),
      },
      required: ["project_id", "name"],
    },
  },
  {
    name: "update_task",
    label: "Update Task",
    description: "Update fields on an existing task.",
    operationType: "write",
    riskLevel: "medium",
    idempotent: true,
    inputSchema: {
      type: "object",
      properties: { task_id: str("Task id"), name: str("Task name"), notes: str("Task notes") },
      required: ["task_id"],
    },
  },
  {
    name: "complete_task",
    label: "Complete Task",
    description: "Mark a task as completed.",
    operationType: "write",
    riskLevel: "medium",
    idempotent: true,
    inputSchema: { type: "object", properties: { task_id: str("Task id") }, required: ["task_id"] },
  },
];

const slackTools: McpTool[] = [
  {
    name: "search_messages",
    label: "Search Messages",
    description: "Search messages across channels the app can access.",
    operationType: "read",
    riskLevel: "low",
    idempotent: true,
    inputSchema: {
      type: "object",
      properties: { query: str("Search query"), count: { type: "number", description: "Results to return", default: 20 } },
      required: ["query"],
    },
  },
  {
    name: "send_message",
    label: "Send Message",
    description: "Post a message to a channel.",
    operationType: "write",
    riskLevel: "medium",
    inputSchema: {
      type: "object",
      properties: { channel: str("Channel id, e.g. C12345"), text: str("Message body") },
      required: ["channel", "text"],
    },
  },
  {
    name: "get_channel",
    label: "Get Channel",
    description: "Retrieve metadata for a channel.",
    operationType: "read",
    riskLevel: "low",
    idempotent: true,
    inputSchema: { type: "object", properties: { channel: str("Channel id") }, required: ["channel"] },
  },
  {
    name: "list_channels",
    label: "List Channels",
    description: "List channels visible to the connected workspace app.",
    operationType: "read",
    riskLevel: "low",
    idempotent: true,
    inputSchema: {
      type: "object",
      properties: { limit: { type: "number", description: "Max channels", default: 50 } },
      required: [],
    },
  },
];

const genericTools: McpTool[] = [
  {
    name: "search",
    label: "Search",
    description: "Search records exposed by this MCP server.",
    operationType: "read",
    riskLevel: "low",
    idempotent: true,
    inputSchema: {
      type: "object",
      properties: { query: str("Search query"), limit: { type: "number", description: "Max results", default: 10 } },
      required: ["query"],
    },
  },
  {
    name: "get_record",
    label: "Get Record",
    description: "Fetch a single record by identifier.",
    operationType: "read",
    riskLevel: "low",
    idempotent: true,
    inputSchema: { type: "object", properties: { record_id: str("Record identifier") }, required: ["record_id"] },
  },
  {
    name: "create_record",
    label: "Create Record",
    description: "Create a new record in the external system.",
    operationType: "write",
    riskLevel: "medium",
    inputSchema: {
      type: "object",
      properties: { collection: str("Collection or object name"), payload: str("JSON payload") },
      required: ["collection", "payload"],
    },
  },
  {
    name: "update_record",
    label: "Update Record",
    description: "Update an existing record.",
    operationType: "write",
    riskLevel: "medium",
    idempotent: true,
    inputSchema: {
      type: "object",
      properties: { record_id: str("Record identifier"), payload: str("JSON payload") },
      required: ["record_id", "payload"],
    },
  },
  {
    name: "delete_record",
    label: "Delete Record",
    description: "Permanently delete a record.",
    operationType: "destructive",
    riskLevel: "high",
    inputSchema: { type: "object", properties: { record_id: str("Record identifier") }, required: ["record_id"] },
  },
];

const profiles: Record<string, McpServerProfile> = {
  jira: {
    id: "jira",
    name: "Jira MCP Server",
    endpoint: "https://jira.demo/mcp",
    isDemoProfile: true,
    protocol: "MCP",
    suggestedAuth: "oauth2",
    tools: jiraTools.slice(0, 6),
  },
  asana: {
    id: "asana",
    name: "Asana MCP Server",
    endpoint: "https://asana.demo/mcp",
    isDemoProfile: true,
    protocol: "MCP",
    suggestedAuth: "oauth2",
    tools: asanaTools,
  },
  slack: {
    id: "slack",
    name: "Slack MCP Server",
    endpoint: "https://slack.demo/mcp",
    isDemoProfile: true,
    protocol: "MCP",
    suggestedAuth: "oauth2",
    tools: slackTools,
  },
};

/** Resolves a user-entered endpoint (or demo keyword) to a simulated MCP server profile. */
export function resolveMcpServer(input: string): McpServerProfile {
  const value = input.trim().toLowerCase();
  if (value.includes("jira") || value.includes("atlassian")) return profiles["jira"]!;
  if (value.includes("asana")) return profiles["asana"]!;
  if (value.includes("slack")) return profiles["slack"]!;

  let host = value;
  try {
    host = new URL(value.startsWith("http") ? value : `https://${value}`).hostname;
  } catch {
    host = value;
  }
  const label = host.replace(/^(www|mcp|api)\./, "").split(".")[0] ?? "custom";
  const pretty = label.charAt(0).toUpperCase() + label.slice(1);
  return {
    id: label,
    name: `${pretty || "Custom"} MCP Server`,
    endpoint: value.startsWith("http") ? input.trim() : `https://${host}/mcp`,
    isDemoProfile: false,
    protocol: "MCP",
    suggestedAuth: "bearer",
    tools: genericTools.slice(0, 4),
  };
}

let seq = 0;
const nid = () => `id_${Date.now().toString(36)}_${(seq++).toString(36)}`;

const action = (
  name: string,
  method: HttpAction["method"],
  endpoint: string,
  description: string,
  params: Array<[string, string, HttpAction["params"][number]["location"], boolean]>,
  body = "",
): HttpAction => ({
  id: nid(),
  name,
  key: name.toLowerCase().replace(/[^a-z0-9]+/g, "_"),
  description,
  method,
  endpoint,
  params: params.map(([pName, type, location, required]) => ({
    id: nid(),
    name: pName,
    type,
    location,
    required,
  })),
  body,
  operationType: method === "GET" ? "read" : method === "DELETE" ? "destructive" : "write",
  riskLevel: method === "GET" ? "low" : method === "DELETE" ? "high" : "medium",
});

export interface HttpApiPreset {
  id: string;
  name: string;
  baseUrl: string;
  actions: HttpAction[];
}

export const httpPresets: HttpApiPreset[] = [
  {
    id: "crm",
    name: "Customer CRM API",
    baseUrl: "https://api.example.com/v1",
    actions: [
      action("Search Customers", "GET", "/customers", "Search customers by name, email or status.", [
        ["query", "string", "query", true],
        ["limit", "number", "query", false],
      ]),
      action("Get Customer", "GET", "/customers/{customer_id}", "Retrieve a single customer record.", [
        ["customer_id", "string", "path", true],
      ]),
      action(
        "Create Customer",
        "POST",
        "/customers",
        "Create a new customer record.",
        [
          ["name", "string", "body", true],
          ["email", "string", "body", true],
        ],
        '{\n  "name": "{{name}}",\n  "email": "{{email}}"\n}',
      ),
      action(
        "Update Customer",
        "PATCH",
        "/customers/{customer_id}",
        "Update fields on an existing customer.",
        [
          ["customer_id", "string", "path", true],
          ["status", "string", "body", false],
        ],
        '{\n  "status": "{{status}}"\n}',
      ),
    ],
  },
  {
    id: "weather",
    name: "Weather API",
    baseUrl: "https://api.weather.example.com/v1",
    actions: [
      action("Get Current Weather", "GET", "/current", "Current conditions for a location.", [
        ["location", "string", "query", true],
        ["units", "string", "query", false],
      ]),
      action("Get Forecast", "GET", "/forecast", "Multi-day forecast for a location.", [
        ["location", "string", "query", true],
        ["days", "number", "query", false],
      ]),
    ],
  },
  {
    id: "ticketing",
    name: "Internal Ticketing API",
    baseUrl: "https://tickets.internal.example.com/api",
    actions: [
      action(
        "Create Ticket",
        "POST",
        "/tickets",
        "Open a new internal support ticket.",
        [
          ["title", "string", "body", true],
          ["severity", "string", "body", true],
        ],
        '{\n  "title": "{{title}}",\n  "severity": "{{severity}}"\n}',
      ),
      action("Get Ticket", "GET", "/tickets/{ticket_id}", "Retrieve a ticket by id.", [
        ["ticket_id", "string", "path", true],
      ]),
      action(
        "Update Ticket",
        "PATCH",
        "/tickets/{ticket_id}",
        "Update ticket fields or status.",
        [
          ["ticket_id", "string", "path", true],
          ["status", "string", "body", false],
        ],
        '{\n  "status": "{{status}}"\n}',
      ),
      action("Search Tickets", "GET", "/tickets", "Search tickets by status or owner.", [
        ["status", "string", "query", false],
        ["owner", "string", "query", false],
      ]),
    ],
  },
  {
    id: "public",
    name: "Public API",
    baseUrl: "https://api.public.example.com",
    actions: [
      action("List Items", "GET", "/items", "List publicly available items.", [
        ["page", "number", "query", false],
      ]),
      action("Get Item", "GET", "/items/{item_id}", "Retrieve a public item.", [
        ["item_id", "string", "path", true],
      ]),
    ],
  },
];

/** Deterministic mock responses for simulated tool / action invocations. */
export function mockToolResponse(toolName: string, args: Record<string, unknown>): unknown {
  switch (toolName) {
    case "search_issues":
      return {
        total: 2,
        issues: [
          { key: "PROJ-101", summary: "Login issue", status: "Open", assignee: "d.sharma" },
          { key: "PROJ-102", summary: "Dashboard bug", status: "Open", assignee: "unassigned" },
        ],
      };
    case "get_issue":
      return {
        key: args["issue_key"] ?? "PROJ-101",
        summary: "Login issue",
        status: "Open",
        priority: "High",
        reporter: "a.kapoor",
      };
    case "create_issue":
      return { key: "PROJ-148", id: "10148", self: "https://jira.demo/rest/api/3/issue/10148", status: "To Do" };
    case "update_issue":
      return { key: args["issue_key"] ?? "PROJ-101", updated: true, fields_changed: Object.keys(args).length - 1 };
    case "add_comment":
      return { id: "c-8891", issue: args["issue_key"] ?? "PROJ-101", created: "2026-09-21T14:32:18Z" };
    case "transition_issue":
      return { key: args["issue_key"] ?? "PROJ-101", status: args["transition"] ?? "Done" };
    case "search_tasks":
      return { tasks: [{ gid: "12001", name: "Draft Q3 roadmap", completed: false }] };
    case "send_message":
      return { ok: true, channel: args["channel"] ?? "C12345", ts: "1758462738.001900" };
    case "search_messages":
      return { matches: [{ channel: "#platform", user: "kai", text: "Deploy finished" }] };
    default:
      return { ok: true, tool: toolName, received_arguments: args };
  }
}

export function mockActionResponse(actionName: string): { status: number; body: unknown } {
  if (actionName.toLowerCase().includes("create")) {
    return { status: 200, body: { id: "CUS-1024", name: "Devansh", status: "active" } };
  }
  if (actionName.toLowerCase().includes("search") || actionName.toLowerCase().includes("list")) {
    return {
      status: 200,
      body: { count: 2, results: [{ id: "CUS-1024", name: "Devansh" }, { id: "CUS-1025", name: "Mira" }] },
    };
  }
  return { status: 200, body: { id: "CUS-1024", name: "Devansh", status: "active" } };
}

const iso = (minutesAgo: number) => new Date(Date.now() - minutesAgo * 60000).toISOString();

export const seedConnectors: Connector[] = [
  {
    id: "c_jira",
    name: "Jira MCP",
    key: "jira_mcp",
    description: "Connect Jira project management capabilities to AEW workflows.",
    iconUrl: "",
    version: "1.2.0",
    connectionType: "mcp",
    baseUrl: "jira",
    resolvedEndpoint: "https://jira.demo/mcp",
    serverName: "Jira MCP Server",
    auth: { ...emptyAuth, type: "oauth2", oauthConnected: true, credentialStored: true, scopes: ["read:jira-work", "write:jira-work"] },
    tools: jiraTools.slice(0, 6),
    selectedTools: ["search_issues", "get_issue", "create_issue", "add_comment", "update_issue", "transition_issue"],
    actions: [],
    status: "connected",
    updatedAt: iso(180),
    lastTested: iso(45),
    executions: [],
  },
  {
    id: "c_sfdc",
    name: "Salesforce API",
    key: "salesforce_api",
    description: "Read and update accounts, contacts and opportunities.",
    iconUrl: "",
    version: "1.0.0",
    connectionType: "http",
    baseUrl: "https://api.salesforce.example.com/v58",
    resolvedEndpoint: "https://api.salesforce.example.com/v58",
    serverName: "Salesforce REST",
    auth: { ...emptyAuth, type: "oauth2", oauthConnected: true, credentialStored: true, scopes: ["api", "refresh_token"] },
    tools: [],
    selectedTools: [],
    actions: httpPresets[0]!.actions,
    status: "connected",
    updatedAt: iso(1440),
    lastTested: iso(1300),
    executions: [],
  },
  {
    id: "c_kb",
    name: "Internal Knowledge API",
    key: "internal_knowledge_api",
    description: "Query the internal documentation and policy knowledge base.",
    iconUrl: "",
    version: "0.9.1",
    connectionType: "http",
    baseUrl: "https://kb.internal.example.com/api",
    resolvedEndpoint: "https://kb.internal.example.com/api",
    serverName: "Knowledge Base",
    auth: { ...emptyAuth, type: "api_key", credentialStored: true },
    tools: [],
    selectedTools: [],
    actions: httpPresets[3]!.actions,
    status: "connected",
    updatedAt: iso(2880),
    lastTested: iso(2800),
    executions: [],
  },
  {
    id: "c_slack",
    name: "Slack MCP",
    key: "slack_mcp",
    description: "Post updates and search conversations in Slack workspaces.",
    iconUrl: "",
    version: "1.0.0",
    connectionType: "mcp",
    baseUrl: "slack",
    resolvedEndpoint: "https://slack.demo/mcp",
    serverName: "Slack MCP Server",
    auth: { ...emptyAuth, type: "oauth2", scopes: ["channels:read", "chat:write"] },
    tools: slackTools,
    selectedTools: [],
    actions: [],
    status: "draft",
    updatedAt: iso(60),
    lastTested: null,
    executions: [],
  },
];

export const seedActivity = [
  { time: "14:32:18", tool: "Search Issues", status: "Success", duration: "342 ms" },
  { time: "14:31:55", tool: "Create Issue", status: "Success", duration: "521 ms" },
  { time: "14:29:02", tool: "Search Issues", status: "Rate limited → retried → success", duration: "1,180 ms" },
  { time: "14:12:40", tool: "Get Issue", status: "Success", duration: "198 ms" },
];
