# MCP Servers

Manage the MCP servers that give an agent its tools: see what the enabled
tools cost in context, connect or pause a server, and switch single tools
on or off.

## When to use

- Settings for an agent or AI assistant that connects to MCP servers: which
  servers it has, which tools are on and what they cost in context.
- Onboarding a new integration with a directory, sign in and tool discovery
  in one place.
- Keeping tool definitions inside a context budget by switching off tools
  the agent does not need.

## When not to use

- Approving or denying individual tool calls while the agent runs.
- Showing everything in the context window, not only tool definitions.
- Following an agent's steps and tool calls live.
- Managing documents an agent retrieves from, rather than tools it calls.

## Installation

```bash
npx shadcn@latest add @arsh/mcp-servers
```

## Usage

```tsx
import { McpServers } from "@/components/arsh/blocks/mcp-servers";

export function AgentTools({ servers, directory }) {
  return (
    <McpServers
      servers={servers}
      directory={directory}
      budget={8000}
      clientName="Northwind agent"
      account={{ name: "Emma Collins", email: "emma@northwind.dev" }}
      onToggleTool={(serverId, toolId, enabled) => saveTool(serverId, toolId, enabled)}
      onPermissionChange={(serverId, permission) => savePermission(serverId, permission)}
      onConnect={async ({ kind, serverId, endpoint }) => {
        if (kind !== "url" && kind !== "retry") await openOAuthWindow(serverId);
        const response = await fetch(`/api/mcp/${serverId}/tools`, {
          method: "POST", body: JSON.stringify({ endpoint }),
        });
        if (!response.ok) throw new Error("The server closed the connection during tools/list.");
        return response.json();
      }}
      onRemove={(serverId) => fetch(`/api/mcp/${serverId}`, { method: "DELETE" })}
    />
  );
}
```

With no props it shows sample servers with real marks and a simulated
connect flow; no account is contacted.

## API reference

### McpServers

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `servers` | `McpServer[]` | sample servers | `{ id, name, brand?, transport, endpoint?, status, error?, permission?, scopes?, tools }`. Only enabled tools of connected servers count toward context. |
| `directory` | `McpDirectoryEntry[]` | sample directory | `{ id, name, brand?, description, transport, endpoint?, auth, scopes?, tools }`. Entries already in the list read Added. |
| `budget` | `number` | `8000` | Token budget for tool definitions; overflow turns amber. |
| `title` | `string` | `"MCP servers"` | Card heading. |
| `clientName` | `string` | `"Northwind agent"` | Agent name on the authorize screen. |
| `account` | `{ name; email; avatar? }` | Emma Collins | Person shown on the authorize screen. |
| `onToggleTool` | `(serverId, toolId, enabled) => void` | – | A tool was switched on or off. |
| `onConnect` | `(request) => void \| McpTool[] \| Promise<…>` | – | Runs on Authorize / connect; resolve with discovered tools, reject to show the error. |
| `onRemove` | `(serverId) => void` | – | Called when the undo window closes. |
| `onPermissionChange` | `(serverId, permission) => void` | – | Default for tool calls changed. |
| `className` | `string` | – | Class on the root element. |

### McpTool

`{ id, name, access: "read" | "write", tokens, enabled }` — tokens are what
the tool's name, description and input schema take in context.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter, Space | Open or close a server row; toggle a tool switch. |
| Arrow down / Arrow up | Move between server rows. Home / End jump. |
| Arrow left / Arrow right | Change the default for tool calls. |
| Command or Control + Z | Undo the last remove. |
| Escape | Close the sheet; Tab stays inside it. |

## Accessibility

- Server rows are buttons with `aria-expanded`, named with status,
  transport, tools on and token cost.
- Status is an icon plus a word, never color alone; read/write tools carry
  an eye or pen icon and the word.
- The context bar is a meter with a spoken value text.
- The sheet is a modal dialog; the card behind it is inert.
- Toggles, connects, failures, removes and undo are announced politely.

## Motion

- Toggling a tool resizes its server's meter segment on a spring; hovering
  a server highlights its segment and dims the others.
- Rows open on a height spring; the sheet rises from the card's bottom
  edge; discovered tools arrive one by one.
- Reduced motion drops travel and height animation.

## Responsive & RTL

- Fills its container up to 720px. Below a 520px container the tool list
  drops its indent and transport hides; below 400px the tool count leaves
  the row and read/write show as icons.
- Logical properties throughout; Latin tool names, endpoints and counts are
  bidi-isolated so RTL mirrors cleanly.

## Notes for AI agents

- Pick a `brand` so the real mark shows: github, linear, notion, slack,
  sentry, stripe, postgresql, figma, vercel, supabase, cloudflare,
  googledrive, atlassian, datadog, hubspot, asana, posthog. Leave brand
  unset for the generic MCP mark.
- Mark every tool read or write honestly: Always allow reads lets read
  tools run without asking.
- Return discovered tools from `onConnect`; throw an `Error` with a
  readable message to show the failure state.
