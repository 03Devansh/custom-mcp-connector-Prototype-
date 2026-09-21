export type OperationType = "read" | "write" | "destructive";
export type RiskLevel = "low" | "medium" | "high" | "critical";
export type ConnectionType = "mcp" | "http";
export type AuthType = "none" | "api_key" | "bearer" | "basic" | "oauth2";

export interface SchemaProperty {
  type: string;
  description?: string;
  enum?: string[];
  default?: string | number;
}

export interface ToolInputSchema {
  type: "object";
  properties: Record<string, SchemaProperty>;
  required: string[];
}

export interface McpTool {
  name: string;
  label: string;
  description: string;
  operationType: OperationType;
  riskLevel: RiskLevel;
  idempotent?: boolean;
  inputSchema: ToolInputSchema;
}

export interface McpServerProfile {
  id: string;
  name: string;
  endpoint: string;
  isDemoProfile: boolean;
  protocol: "MCP";
  suggestedAuth: AuthType;
  tools: McpTool[];
}

export interface AuthConfig {
  type: AuthType;
  apiKeyName: string;
  apiKeyValue: string;
  apiKeyPlacement: "header" | "query";
  bearerToken: string;
  username: string;
  password: string;
  authorizationUrl: string;
  tokenUrl: string;
  clientId: string;
  clientSecret: string;
  scopes: string[];
  oauthConnected: boolean;
  credentialStored: boolean;
}

export type ParamLocation = "path" | "query" | "header" | "body";

export interface HttpParam {
  id: string;
  name: string;
  type: string;
  location: ParamLocation;
  required: boolean;
}

export interface HttpAction {
  id: string;
  name: string;
  key: string;
  description: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  endpoint: string;
  params: HttpParam[];
  body: string;
  operationType: OperationType;
  riskLevel: RiskLevel;
}

export interface ExecutionResult {
  id: string;
  toolName: string;
  toolLabel: string;
  status: "success" | "error";
  statusCode: number | null;
  durationMs: number;
  args: Record<string, unknown>;
  response: unknown;
  timestamp: string;
  note?: string;
}

export interface Connector {
  id: string;
  name: string;
  key: string;
  description: string;
  iconUrl: string;
  version: string;
  connectionType: ConnectionType;
  baseUrl: string;
  resolvedEndpoint: string;
  serverName: string;
  auth: AuthConfig;
  tools: McpTool[];
  selectedTools: string[];
  actions: HttpAction[];
  status: "connected" | "draft";
  updatedAt: string;
  lastTested: string | null;
  executions: ExecutionResult[];
}

export const emptyAuth: AuthConfig = {
  type: "none",
  apiKeyName: "X-API-Key",
  apiKeyValue: "",
  apiKeyPlacement: "header",
  bearerToken: "",
  username: "",
  password: "",
  authorizationUrl: "https://auth.example.com/oauth/authorize",
  tokenUrl: "https://auth.example.com/oauth/token",
  clientId: "",
  clientSecret: "",
  scopes: ["read", "write"],
  oauthConnected: false,
  credentialStored: false,
};

export const authLabels: Record<AuthType, string> = {
  none: "No Authentication",
  api_key: "API Key",
  bearer: "Bearer Token",
  basic: "Basic Authentication",
  oauth2: "OAuth 2.0",
};
