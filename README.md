# Custom Mcp Connector

Build a polished, enterprise-grade interactive prototype for a feature called:

"Custom Connectors"

This is a prototype for an AI workflow automation platform called "AEW" (Agentic Execution Workflows).

The purpose of the prototype is to demonstrate how a user can create a custom connector to an external HTTP API or MCP server, configure authentication, discover/select tools, inspect tool schemas, and test tool execution.

IMPORTANT:

This is primarily a frontend/product prototype for demonstrating the concept in an interview.

Do NOT require real external credentials, real Jira credentials, or real OAuth credentials.

Instead, implement a realistic DEMO/SIMULATION MODE with realistic behavior and mock data.

The prototype should LOOK and FEEL like a real enterprise SaaS product rather than a toy/demo.

--------------------------------------------------

1. CORE PRODUCT IDEA

--------------------------------------------------

AEW allows users to create reusable custom connectors to external systems.

A connector has three conceptual layers:

1. Connection

   - What external system are we connecting to?

   - Where is it?

   - HTTP API or MCP server?

2. Authentication

   - How do we authenticate?

   - No Auth

   - API Key

   - Bearer Token

   - Basic Auth

   - OAuth 2.0

3. Tools / Actions

   - What capabilities are exposed?

   - For MCP: discover tools from the server and allow the user to select them.

   - For HTTP API: allow the user to define API actions manually.

The UX should make this conceptual separation extremely clear.

Use a clean step-based creation flow:

STEP 1 — Basic Configuration

STEP 2 — Authentication

STEP 3 — Tools & Actions

STEP 4 — Review & Test

STEP 5 — Saved Connector

Show a progress indicator at the top.

Example:

1 Basic Configuration → 2 Authentication → 3 Tools & Actions → 4 Review & Test

The current step should be visually highlighted.

--------------------------------------------------

2. VISUAL DESIGN

--------------------------------------------------

Use a modern enterprise SaaS design.

Design language:

- Clean

- Minimal

- Professional

- Technical but approachable

- Lots of whitespace

- Subtle borders

- Rounded cards

- Small informative icons

- Tooltips

- Inline explanations

- Clear hierarchy

- No excessive gradients

- No flashy animations

- No unnecessary illustrations

Think:

Linear + Vercel + modern enterprise developer platform.

Use a neutral/light interface.

Main content should be centered with a maximum width around 1100-1200px.

Use a left sidebar for the overall AEW product.

Sidebar:

AEW

--------------------------------

Dashboard

Agents

Workflows

Connectors

Executions

Templates

Settings

"Connectors" should be highlighted.

Top navigation:

Connectors

  / 

Create Custom Connector

--------------------------------------------------

3. CONNECTORS LIST PAGE

--------------------------------------------------

Before opening the creation flow, show a simple Connectors page.

Header:

Connectors

Subtitle:

"Connect external APIs and MCP servers to your AI workflows."

Top-right button:

+ Create Connector

Below, show existing connector cards/table.

Example connectors:

Jira MCP

Status: Connected

Type: MCP Server

Tools: 6

Salesforce API

Status: Connected

Type: HTTP API

Actions: 4

Internal Knowledge API

Status: Connected

Type: HTTP API

Actions: 3

Slack MCP

Status: Draft

Type: MCP Server

Tools: 8

Each row/card should show:

- Icon

- Name

- Description

- Connection type

- Authentication type

- Number of tools/actions

- Status

- Last updated

- Three-dot menu

Clicking "+ Create Connector" starts the creation flow.

--------------------------------------------------

4. STEP 1 — BASIC CONFIGURATION

--------------------------------------------------

Title:

Create Custom Connector

Subtitle:

"Connect an external API or MCP server and make its capabilities available to your AI workflows."

Fields:

A. Connector Name

Label:

Connector Name

Placeholder:

e.g. Jira MCP

Helper:

"A human-readable name shown throughout AEW."

Example value:

Jira MCP

B. Connector Key

Label:

Connector Key

Placeholder:

e.g. jira_mcp

Helper:

"A stable identifier used internally by workflows. This should not change when the display name changes."

Default generated automatically from the name.

For example:

Jira MCP

automatically generates:

jira_mcp

Allow editing.

C. Description

Label:

Description

Placeholder:

"Connect Jira project management capabilities to AEW workflows."

Helper:

"Describe what this connector provides. This helps users understand when to use it."

D. Icon URL

Label:

Icon URL

Placeholder:

https://example.com/jira-icon.svg

Helper:

"Optional. Provide a publicly accessible image URL for the connector icon."

Show a small icon preview if a valid-looking URL is entered.

For demo purposes, if the user enters "Jira", automatically show a Jira-style icon placeholder.

E. Version

Label:

Version

Default:

1.0.0

Helper:

"Version of this connector definition."

F. Connection Type

This is a major choice.

Use two large selectable cards:

--------------------------------

MCP Protocol Server

--------------------------------

Connect to an MCP server and discover its available tools.

Icon: server/network icon

Badge:

Recommended for AI-native integrations

--------------------------------

HTTP API

--------------------------------

Connect directly to an HTTP REST API and define API actions.

Icon: globe/API icon

When the user clicks MCP:

Select it.

When the user clicks HTTP API:

Select it.

Show a small info box:

MCP:

"AEW connects to an MCP server, discovers its tools, and exposes selected capabilities to workflows."

HTTP API:

"AEW connects directly to an HTTP endpoint. You define the API operations that AEW can execute."

G. Base URL

Label:

Server / Base URL

Placeholder for MCP:

https://mcp.example.com/mcp

Placeholder for HTTP:

https://api.example.com/v1

Helper:

"The network endpoint AEW will use to communicate with the external service."

IMPORTANT DEMO BEHAVIOR:

If the user enters any of these values:

Jira

jira

Jira MCP

jira.com

https://jira.example.com

https://jira.demo

https://api.atlassian.com

AND Connection Type = MCP,

treat this as a DEMO JIRA MCP SERVER.

Do not actually make a network request.

Instead:

1. Validate the field.

2. Show a green "Server recognized" state.

3. Display:

Jira MCP Server

Demo server detected

Endpoint:

https://jira.demo/mcp

Server status:

Available

Protocol:

MCP

Tools available:

6

Then allow the user to continue.

This is deliberately simulated for the prototype.

Add a small label:

"Demo environment"

so nobody mistakes it for a live Jira connection.

For arbitrary URLs, simulate a generic MCP server.

For example:

https://mcp.acme.com/mcp

should result in:

Acme MCP Server

Connected in demo mode

5 tools discovered

Use mock tool data.

--------------------------------------------------

5. MCP-SPECIFIC DISCOVERY BEHAVIOR

--------------------------------------------------

This is VERY IMPORTANT.

When Connection Type = MCP, the UI should demonstrate the correct conceptual MCP flow.

After the user enters the MCP server URL and clicks:

"Connect & Discover Tools"

show a short loading state:

Connecting to MCP server...

Validating endpoint...

Discovering capabilities...

Fetching available tools...

Then show:

Connection successful

Server:

Jira MCP Server

Protocol:

MCP

Endpoint:

https://jira.demo/mcp

Status:

Connected

Then automatically discover a tool catalog.

This should visually represent:

AEW MCP Client

        ↓

Connect to MCP Server

        ↓

Discover Tools

        ↓

Receive Tool Definitions

        ↓

Display Tool Catalog

The tool definitions should contain:

- Name

- Description

- Input schema

- Required fields

- Optional fields

- Risk level

- Read/write classification

Do not pretend that the URL itself magically contains tools.

The prototype should make it clear that AEW connects to an MCP server and retrieves the server's advertised tools.

Current MCP behavior is centered around tools being discoverable and carrying their name, description, and input schema; tool invocation then calls a specific tool with arguments. Reflect that model in the prototype. 

--------------------------------------------------

6. JIRA DEMO TOOL CATALOG

--------------------------------------------------

When Jira is detected, show:

"Tools discovered from Jira MCP Server"

Subtitle:

"These tools were advertised by the connected MCP server."

Show a list of selectable tool cards.

Tool 1:

Search Issues

Name:

search_issues

Description:

Search Jira issues using JQL and optional filters.

Type:

Read

Risk:

Low

Inputs:

jql

max_results

Tool 2:

Get Issue

Name:

get_issue

Description:

Retrieve details for a specific Jira issue.

Type:

Read

Risk:

Low

Inputs:

issue_key

Tool 3:

Create Issue

Name:

create_issue

Description:

Create a new issue in a Jira project.

Type:

Write

Risk:

Medium

Inputs:

project_key

summary

description

issue_type

priority

Tool 4:

Update Issue

Name:

update_issue

Description:

Update fields on an existing Jira issue.

Type:

Write

Risk:

Medium

Inputs:

issue_key

summary

description

priority

assignee

Tool 5:

Add Comment

Name:

add_comment

Description:

Add a comment to an existing Jira issue.

Type:

Write

Risk:

Medium

Inputs:

issue_key

comment

Tool 6:

Transition Issue

Name:

transition_issue

Description:

Move an issue to another workflow status.

Type:

Write

Risk:

Medium

Inputs:

issue_key

transition

Each tool should have:

[checkbox]

Tool name

Description

Read/Write badge

Risk badge

"View schema" button

When clicking "View schema", open a side panel.

--------------------------------------------------

7. TOOL SELECTION

--------------------------------------------------

At the top:

6 tools discovered

Selected:

0 of 6

Buttons:

Select all

Clear all

Each tool should have a checkbox.

Example:

☑ Search Issues

☑ Get Issue

☑ Create Issue

☐ Update Issue

☐ Add Comment

☐ Transition Issue

Show an informational callout:

"Tool access"

"Select only the tools this connector should expose to workflows. Limiting the tool set reduces unnecessary capabilities and gives administrators greater control over what an AI agent can invoke."

The selection is saved in application state.

Example:

Selected tools:

search_issues

get_issue

create_issue

When the user proceeds, only those tools are included in the connector.

--------------------------------------------------

8. TOOL DETAIL / SCHEMA PANEL

--------------------------------------------------

When clicking "View schema", open a right-side drawer.

Example:

Create Issue

create_issue

Description:

Create a new issue in a Jira project.

Classification:

Write

Risk:

Medium

Input Schema

project_key

Type: string

Required: Yes

Description:

Jira project key, e.g. PROJ

summary

Type: string

Required: Yes

Description:

Short title of the issue

description

Type: string

Required: No

Description:

Detailed description

issue_type

Type: string

Required: Yes

Allowed values:

Bug

Task

Story

Epic

priority

Type: string

Required: No

Allowed values:

Low

Medium

High

Highest

Show a JSON Schema preview below:

{

  "type": "object",

  "properties": {

    "project_key": {

      "type": "string"

    },

    "summary": {

      "type": "string"

    },

    "description": {

      "type": "string"

    },

    "issue_type": {

      "type": "string"

    },

    "priority": {

      "type": "string"

    }

  },

  "required": [

    "project_key",

    "summary",

    "issue_type"

  ]

}

Add a small tooltip:

"Input schema tells the AI and AEW exactly what arguments this tool accepts."

--------------------------------------------------

9. AUTHENTICATION SCREEN

--------------------------------------------------

STEP 2:

Authentication

Subtitle:

"Choose how AEW should authenticate with this external service."

Show five cards:

1. No Authentication

2. API Key

3. Bearer Token

4. Basic Authentication

5. OAuth 2.0

Each should have a short description.

No Authentication:

"Use when the external endpoint is publicly accessible."

API Key:

"Use a service-provided API key to authenticate requests."

Bearer Token:

"Send an access token in the Authorization header."

Basic Authentication:

"Authenticate using username and password."

OAuth 2.0:

"Authorize AEW to access the external service on the user's behalf."

--------------------------------------------------

10. AUTHENTICATION INTERACTIONS

--------------------------------------------------

API KEY:

Fields:

Key name:

X-API-Key

API Key:

**************

Placement dropdown:

Header

Query Parameter

Helper:

"Store credentials securely. They should never be exposed to the AI model."

Show:

Credential stored securely ✓

Do not display the actual secret after saving.

--------------------------------------------------

BEARER TOKEN:

Field:

Access Token

**************

Helper:

"AEW sends this as Authorization: Bearer <token>."

Show:

Credential stored securely ✓

--------------------------------------------------

BASIC AUTH:

Username

Password

Show/hide password icon.

Security warning:

"Use HTTPS/TLS when sending Basic Authentication credentials."

--------------------------------------------------

OAUTH 2.0:

Do NOT ask the user to paste an access token.

Instead show:

OAuth 2.0

Authorization Server URL

https://auth.example.com/oauth/authorize

Token URL

https://auth.example.com/oauth/token

Client ID

••••••••

Client Secret

••••••••

Scopes

read

write

Button:

Connect with OAuth

When clicked, simulate an OAuth authorization window.

Show:

Connecting to authorization server...

Then:

Sign in to Example Service

Requested permissions:

✓ Read your projects

✓ Create and update tasks

Buttons:

Cancel

Allow Access

When Allow Access is clicked:

show:

Authorization successful ✓

Access token received

Refresh token received

Scopes granted:

read

write

Then show:

Connection established.

IMPORTANT:

This is a simulated OAuth flow.

Do not make the prototype require real OAuth credentials.

Add a small "Demo OAuth" badge.

--------------------------------------------------

11. HTTP API FLOW

--------------------------------------------------

If the user selects HTTP API in Step 1, do NOT show MCP tool discovery.

Instead show:

"Define API Actions"

Subtitle:

"Describe the HTTP operations AEW can execute against this API."

Example demo:

Connection:

Customer CRM API

Base URL:

https://api.example.com/v1

Actions:

1. Search Customers

2. Get Customer

3. Create Customer

4. Update Customer

Button:

+ Add Action

--------------------------------------------------

12. HTTP ACTION BUILDER

--------------------------------------------------

When clicking "+ Add Action", open a form.

Fields:

Action Name

Description

HTTP Method

Dropdown:

GET

POST

PUT

PATCH

DELETE

Endpoint

Example:

/customers

Parameters

Allow adding parameters.

Each parameter row:

Name

Type

Location

Required

Location options:

Path

Query

Header

Body

Example:

customer_id

string

Path

Required

Request Body

Allow JSON body editor.

Example:

{

  "name": "{{name}}",

  "email": "{{email}}"

}

Authentication should automatically be applied based on the authentication configuration.

Response mapping:

Allow a simple JSON preview.

Show:

"Test Action"

Button.

When clicked, simulate an API call and show:

Request

Response

Status code

Execution time

Example:

POST /customers

Status:

200 OK

Response:

{

  "id": "CUS-1024",

  "name": "Devansh",

  "status": "active"

}

--------------------------------------------------

13. HTTP DEMO EXAMPLES

--------------------------------------------------

Provide a dropdown:

Demo API

Options:

Customer CRM API

Weather API

Internal Ticketing API

Public API

If Customer CRM API is selected:

Actions:

Search Customers

Get Customer

Create Customer

Update Customer

If Weather API:

Actions:

Get Current Weather

Get Forecast

If Internal Ticketing API:

Actions:

Create Ticket

Get Ticket

Update Ticket

Search Tickets

This allows the interviewer to see that the connector framework is generic and isn't hardcoded specifically for Jira.

--------------------------------------------------

14. STEP 3 — TOOLS & ACTIONS SUMMARY

--------------------------------------------------

For MCP:

Title:

Tools discovered

Show:

Server:

Jira MCP Server

6 tools discovered

3 selected

Selected tools:

✓ Search Issues

✓ Get Issue

✓ Create Issue

Unselected:

○ Update Issue

○ Add Comment

○ Transition Issue

Button:

Continue

For HTTP:

Title:

API Actions

Show:

4 actions configured

Search Customers

Get Customer

Create Customer

Update Customer

Button:

Continue

--------------------------------------------------

15. STEP 4 — REVIEW & TEST

--------------------------------------------------

Create a clean summary page.

Title:

Review Connector

Sections:

BASIC CONFIGURATION

Name:

Jira MCP

Key:

jira_mcp

Description:

Connect Jira project management capabilities to AEW workflows.

Connection:

MCP Protocol Server

Endpoint:

https://jira.demo/mcp

Authentication:

OAuth 2.0

Scopes:

read

write

Capabilities:

3 of 6 tools selected

Tools:

Search Issues

Get Issue

Create Issue

Then show:

"Test Connection"

button.

When clicked:

Run a simulated sequence:

1. Validate configuration ✓

2. Connect to server ✓

3. Authenticate ✓

4. Discover tools ✓

5. Validate selected tools ✓

Then:

Connection test successful

--------------------------------------------------

16. TEST TOOL EXECUTION

--------------------------------------------------

After successful connection, show:

"Test a Tool"

Dropdown:

Search Issues

Get Issue

Create Issue

If Search Issues is selected:

Show dynamically generated form based on its schema.

JQL:

project = PROJ AND status = Open

Max results:

10

Button:

Run Tool

When clicked, show an execution panel.

Example:

Tool:

search_issues

Status:

Success

Execution time:

342 ms

Arguments:

{

  "jql": "project = PROJ AND status = Open",

  "max_results": 10

}

Response:

{

  "issues": [

    {

      "key": "PROJ-101",

      "summary": "Login issue",

      "status": "Open"

    },

    {

      "key": "PROJ-102",

      "summary": "Dashboard bug",

      "status": "Open"

    }

  ]

}

Show a small timeline:

Tool selected

↓

Arguments validated

↓

Authentication attached

↓

Tool invoked

↓

Response received

This is important because it visually teaches how an AI tool invocation works.

--------------------------------------------------

17. SIMULATE ERRORS

--------------------------------------------------

The prototype should also demonstrate realistic failure states.

Add a small "Simulation" dropdown in the test panel:

Success

401 Unauthorized

403 Forbidden

404 Not Found

429 Rate Limited

500 Server Error

Timeout

If 401:

Show:

Authentication failed

"The access token may have expired or is invalid."

Action:

Re-authenticate

If 403:

Show:

Permission denied

"The credential is valid, but this user/application does not have permission to perform this action."

If 404:

Show:

Resource not found

If 429:

Show:

Rate limit exceeded

"AEW would normally apply retry/backoff or queueing according to the connector's retry policy."

Show:

Retry in 2 seconds

Then simulate success.

If 500:

Show:

External service error

"Retry may be appropriate depending on the operation."

If Timeout:

Show:

Request timed out

"Check endpoint availability and timeout configuration."

--------------------------------------------------

18. RISK / WRITE ACTION WARNINGS

--------------------------------------------------

For destructive or write tools, show an appropriate warning.

For example:

Create Issue:

Medium risk

Delete Issue:

High risk

Delete Project:

Critical risk

For high-risk tools:

"Human approval recommended"

Do not block the demo; simply demonstrate governance.

Show tool annotations:

Read-only

Write

Destructive

Idempotent

Use small badges.

Example:

[READ] [LOW RISK]

or

[WRITE] [MEDIUM RISK]

or

[DESTRUCTIVE] [HIGH RISK]

--------------------------------------------------

19. TOOL PERMISSION MODEL

--------------------------------------------------

Include a section in the connector review:

Tool Access

The connector currently exposes:

3 tools

Search Issues

Create Issue

Get Issue

Show:

"Only selected tools are available to workflows using this connector."

Include an info tooltip:

"Tool discovery and tool authorization are separate concepts. The MCP server may advertise many tools, while AEW can choose which tools to expose to workflows."

--------------------------------------------------

20. SAVING THE CONNECTOR

--------------------------------------------------

At the end:

Button:

Save Connector

After clicking:

Show a success screen.

Icon checkmark.

"Connector created successfully"

Jira MCP

Connected

MCP Server

3 tools enabled

Buttons:

Open Connector

Create Workflow

Back to Connectors

--------------------------------------------------

21. SAVED CONNECTOR DETAIL PAGE

--------------------------------------------------

Clicking "Open Connector" should show:

Jira MCP

Connected

MCP Protocol Server

Tabs:

Overview

Authentication

Tools

Activity

Overview:

Endpoint

Authentication

Status

Version

Last tested

Number of tools

Authentication:

OAuth 2.0

Scopes:

read

write

Never display actual secrets.

Tools:

Show enabled and available tools.

Example:

Enabled:

✓ Search Issues

✓ Get Issue

✓ Create Issue

Available but disabled:

○ Update Issue

○ Add Comment

○ Transition Issue

Activity:

Show simulated execution history.

Example:

14:32:18

Search Issues

Success

342 ms

14:31:55

Create Issue

Success

521 ms

14:29:02

Search Issues

Rate limited → retried → success

--------------------------------------------------

22. CONNECTOR ARCHITECTURE INFO PANEL

--------------------------------------------------

Add a small "How it works" button somewhere on the connector page.

When clicked, open a modal/drawer:

How Custom Connectors Work

1. Connect

AEW connects to the external API or MCP server.

2. Authenticate

AEW uses the configured authentication method.

3. Discover / Define Capabilities

MCP servers expose tools.

HTTP APIs use configured actions.

4. Select

Administrators choose which capabilities workflows can access.

5. Execute

AI agents invoke selected tools through AEW.

Diagram:

AI Agent

   ↓

AEW Workflow

   ↓

Custom Connector

   ↓

Authentication

   ↓

HTTP API / MCP Server

   ↓

External System

--------------------------------------------------

23. IMPORTANT MCP BEHAVIOR

--------------------------------------------------

The prototype should NOT incorrectly imply:

"Enter any Jira URL and the URL itself exposes Jira tools."

Instead, visually represent:

User provides MCP server endpoint

        ↓

AEW connects to MCP server

        ↓

MCP server advertises/discovers tools

        ↓

AEW receives tool definitions

        ↓

AEW displays tools

        ↓

User selects tools

        ↓

Workflow can invoke selected tools

For the demo, entering "Jira" should simply trigger a MOCK Jira MCP server response.

Make this explicit with:

"Demo server"

This is important because the prototype is demonstrating the product concept, not actually integrating with Jira.

--------------------------------------------------

24. DEMO SERVER DATA

--------------------------------------------------

Create mock server profiles.

PROFILE 1 — JIRA

Trigger values:

jira

Jira

Jira MCP

jira.com

Server:

Jira MCP Server

URL:

https://jira.demo/mcp

Tools:

search_issues

get_issue

create_issue

update_issue

add_comment

transition_issue

Authentication:

OAuth 2.0

--------------------------------------------------

PROFILE 2 — ASANA

Trigger values:

asana

Asana

Asana MCP

Server:

Asana MCP Server

URL:

https://asana.demo/mcp

Tools:

search_tasks

get_task

create_task

update_task

complete_task

Authentication:

OAuth 2.0

--------------------------------------------------

PROFILE 3 — SLACK

Trigger:

slack

Tools:

search_messages

send_message

get_channel

list_channels

Authentication:

OAuth 2.0

--------------------------------------------------

PROFILE 4 — GENERIC MCP

Any other URL.

Server:

Custom MCP Server

Tools:

search

get_record

create_record

update_record

Authentication:

whatever the user selected.

--------------------------------------------------

25. DEMO OAUTH BEHAVIOR

--------------------------------------------------

OAuth must be simulated.

When clicking:

Connect with OAuth

show a modal that resembles an OAuth consent screen.

Example:

Connect Jira

"AEW is requesting access to your Jira account."

Requested permissions:

✓ Read project data

✓ Read issues

✓ Create and update issues

Buttons:

Cancel

Allow Access

Clicking Allow Access:

show:

Authorization successful ✓

Granted scopes:

read:jira-work

write:jira-work

Access token:

••••••••••••

Refresh token:

••••••••••••

Never display real credentials.

Add:

"Demo OAuth flow"

badge.

--------------------------------------------------

26. TOOL SCHEMA BEHAVIOR

--------------------------------------------------

The application should maintain tool definitions as structured JavaScript/TypeScript objects.

Each tool should have something similar to:

{

  name: "create_issue",

  description: "Create a new issue in a Jira project.",

  operationType: "write",

  riskLevel: "medium",

  inputSchema: {

    type: "object",

    properties: {

      project_key: {

        type: "string",

        description: "Jira project key"

      },

      summary: {

        type: "string",

        description: "Issue title"

      }

    },

    required: ["project_key", "summary"]

  }

}

Use this schema to dynamically generate:

- Tool detail UI

- Input forms

- Validation

- Test execution forms

Do not hardcode separate forms for every tool.

--------------------------------------------------

27. STATE MANAGEMENT

--------------------------------------------------

Maintain application state for:

connector name

connector key

description

icon URL

version

connection type

base URL

authentication type

authentication configuration

OAuth scopes

server connection status

discovered tools

selected tools

HTTP actions

test results

execution history

The entire flow should work without page reload.

If the user goes backward:

Step 3 → Step 2

the previous values should still be present.

If they return to Step 3:

their tool selections should remain.

--------------------------------------------------

28. VALIDATION

--------------------------------------------------

Add sensible frontend validation.

Required:

Connector Name

Connector Key

Connection Type

Base URL

If MCP:

Base URL must look like a URL OR one of the demo keywords.

If HTTP:

Base URL must look like a URL.

If API Key:

API key is required.

If Basic Auth:

username and password required.

If OAuth:

authorization URL, token URL and client ID required.

Show inline validation errors.

Don't overwhelm the user.

--------------------------------------------------

29. RESPONSIVE DESIGN

--------------------------------------------------

Desktop is the priority because this is an interview prototype.

But make it reasonably responsive.

On desktop:

Sidebar + main content.

On tablet:

Sidebar collapses.

On mobile:

Sidebar becomes drawer.

Tool schema drawer becomes full-screen modal.

--------------------------------------------------

30. MICROCOPY

--------------------------------------------------

Use helpful, concise explanations throughout the UI.

Examples:

Connection Type:

"Choose how AEW communicates with the external service."

Authentication:

"Choose how AEW obtains permission to communicate with the service."

MCP:

"Connect to an MCP server and discover the tools it exposes."

HTTP API:

"Connect directly to an HTTP API and define the operations AEW can execute."

Tool discovery:

"These capabilities were advertised by the connected MCP server."

Tool selection:

"Choose which discovered tools should be available to workflows."

Input schema:

"Defines the arguments the tool accepts."

OAuth:

"Authorize AEW to access this service on your behalf."

Credentials:

"Credentials are stored separately from connector metadata and should never be exposed to the AI model."

--------------------------------------------------

31. INTERACTION QUALITY

--------------------------------------------------

Every major action should have feedback.

Examples:

Connect

→ loading state

→ success/error

Discover Tools

→ skeleton/loading

→ tools appear

Save

→ saving

→ success toast

Test Tool

→ execution spinner

→ result/error

OAuth

→ authorization modal

→ success

Use subtle animations only.

Do not over-animate.

--------------------------------------------------

32. IMPORTANT PRODUCT PRINCIPLES

--------------------------------------------------

The UI should communicate these principles without explicitly explaining them everywhere:

1. MCP is a protocol/interface, not an authentication mechanism.

2. Authentication determines how AEW obtains access.

3. Authorization/scopes determine what access is permitted.

4. MCP servers expose tools.

5. AEW can discover tools from MCP servers.

6. AEW can allowlist/select tools.

7. HTTP APIs may require manually configured actions.

8. Tool definitions include descriptions and input schemas.

9. Credentials should be separated from connector metadata.

10. AI agents should only see/invoke the capabilities exposed to them.

11. Write/destructive operations should have appropriate risk indicators.

12. Tool execution should have observable status and error handling.

--------------------------------------------------

33. INTERVIEW DEMO MODE

--------------------------------------------------

Add a small toggle in the top-right:

Demo Mode: ON

When ON:

- Jira keyword triggers mock Jira MCP server.

- Asana keyword triggers mock Asana MCP server.

- Slack keyword triggers mock Slack MCP server.

- OAuth is simulated.

- Tool discovery is simulated.

- Tool execution is simulated.

- API execution is simulated.

- No real credentials are required.

Add a small "Demo environment" badge.

This is extremely important for reliability during an interview.

--------------------------------------------------

34. INTERVIEW STORY MODE

--------------------------------------------------

Add an optional button:

"Show Architecture"

This opens a clean visual architecture diagram:

                 AI Agent

                    ↓

              AEW Workflow

                    ↓

            Custom Connector

                    ↓

       ┌────────────┴────────────┐

       ↓                         ↓

    HTTP API                MCP Server

       ↓                         ↓

 Authentication            Tool Discovery

       ↓                         ↓

 External System           Selected Tools

                                 ↓

                           External Systems

Below it:

"Custom connectors make external capabilities reusable across AI workflows without requiring every integration to be built as a native AEW connector."

Do NOT claim a measured percentage improvement because this is a prototype and no real performance metric has been provided.

--------------------------------------------------

35. FINAL DEMO SCENARIO

--------------------------------------------------

Make sure the following exact demo works:

1. Open Connectors.

2. Click:

+ Create Connector

3. Enter:

Name:

Jira MCP

Description:

Connect Jira project management capabilities to AEW workflows.

Connector Key:

jira_mcp

Version:

1.0.0

Connection Type:

MCP Protocol Server

Base URL:

Jira

4. Click:

Connect & Discover Tools

5. Show:

Jira MCP Server

Demo server detected

Connected

6. Show:

6 tools discovered

7. Select:

Search Issues

Get Issue

Create Issue

8. Continue.

9. Choose:

OAuth 2.0

10. Click:

Connect with OAuth

11. Show simulated OAuth consent.

12. Click:

Allow Access

13. Show:

Authorization successful.

14. Continue.

15. Review:

Jira MCP

MCP Server

OAuth 2.0

3 of 6 tools selected

16. Click:

Test Connection

17. Show:

Connection successful.

18. Click:

Test a Tool

19. Select:

Search Issues

20. Dynamically render:

JQL

Max Results

21. Enter:

project = PROJ AND status = Open

22. Click:

Run Tool

23. Show:

Tool invoked successfully.

Return realistic mock Jira issues.

24. Show execution timeline:

Tool selected

→ Arguments validated

→ Authentication applied

→ MCP tool invoked

→ Response received

This should feel like a complete working product flow.

--------------------------------------------------

36. CODE QUALITY

--------------------------------------------------

Use React + TypeScript.

Use reusable components.

Recommended component structure:

App

├── Sidebar

├── ConnectorList

├── ConnectorWizard

│   ├── BasicConfigurationStep

│   ├── AuthenticationStep

│   ├── ToolsStep

│   ├── ReviewStep

│   └── TestStep

├── ToolCatalog

├── ToolDetailDrawer

├── OAuthDemoModal

├── ToolExecutionPanel

├── HttpActionBuilder

├── ConnectorDetail

└── ArchitectureModal

Create reusable UI components for:

Input

Select

Button

Badge

Tooltip

InfoCallout

StepIndicator

ToolCard

SchemaViewer

StatusIndicator

Modal

Drawer

ExecutionTimeline

Keep demo data separated from UI components.

Use clean TypeScript types/interfaces for:

Connector

AuthenticationConfig

McpServer

McpTool

ToolInputSchema

HttpAction

ExecutionResult

--------------------------------------------------

37. MOST IMPORTANT REQUIREMENT

--------------------------------------------------

Do NOT build this as a collection of static screens.

It must be an INTERACTIVE PROTOTYPE.

The user's choices on one screen must affect subsequent screens.

Examples:

If Connection Type = MCP:

→ show MCP server connection and tool discovery.

If Connection Type = HTTP API:

→ show HTTP action configuration.

If Authentication = OAuth:

→ show OAuth-specific configuration and simulated OAuth flow.

If Authentication = API Key:

→ show API key fields.

If Jira is entered as the MCP endpoint:

→ show Jira demo server and Jira tools.

If Asana is entered:

→ show Asana demo server and Asana tools.

If a generic URL is entered:

→ show generic MCP tools.

If the user selects only 3 tools:

→ Review should show 3 selected tools.

If the user deselects a tool:

→ it should disappear from the enabled tools list.

If the user tests a tool:

→ generate the test form dynamically from its input schema.

If the user chooses an error simulation:

→ display the appropriate realistic error state.

Everything should be connected through application state.

--------------------------------------------------

38. OVERALL UX GOAL

--------------------------------------------------

The final prototype should make an interviewer immediately understand:

"Ah, this platform lets users connect an external API or MCP server, authenticate it, discover/configure its capabilities, select the tools they want, test those tools, and then make those capabilities available to AI workflows."

The product should feel like a real feature that could exist inside an enterprise AI workflow platform.

Prioritize:

clarity

correct architecture

interactive behavior

polished UI

realistic tool discovery

realistic authentication

realistic tool schemas

realistic execution states

good product explanations

Avoid:

marketing fluff

unnecessary dashboards

fake analytics

excessive animations

real credentials

real external integrations

overcomplicated backend infrastructure

This is a PRODUCT PROTOTYPE demonstrating the intended architecture and user experience.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://custom-mcp-connector.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/526e7b3e-0fe5-46d4-82cf-e4f02f07c074).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
