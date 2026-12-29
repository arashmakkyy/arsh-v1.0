# Agent Gallery

A marketplace card of AI agent templates: filter by team, search by agent or
app, preview a sample run, and install inline — choose a workspace, grant
access app by app, and the card confirms with a check.

## When to use

- An agents or integrations page where people browse and install ready-made AI agents.
- Onboarding that suggests agent templates by team and installs one without leaving the page.
- A marketplace teaser on a dashboard or settings page.

## When not to use

- Configuring a single agent's prompt, tools or schedule — use a settings form.
- Showing a running agent's progress — use an agent status or tool-call item.
- Catalogs with hundreds of items needing pagination and facets — use a full-page table.

## Install

```bash
npx shadcn@latest add @arsh/agent-gallery
```

This installs the item source plus its registry dependencies
(`arsh-brand-icons`, `arsh-motion-tokens`) and npm dependencies
(`lucide-react`, `motion`).

## Usage

```tsx
import { AgentGallery } from "@/components/arsh/blocks/agent-gallery";

// Sample catalog (20 agents) with simulated installs
<AgentGallery />

// Real installs
<AgentGallery
  agents={templates}
  workspaces={[{ id: "acme", name: "Acme", detail: "Business · 48 seats" }]}
  installed={installedIds}
  onInstalledChange={setInstalledIds}
  onInstall={async (agent, workspace, signal) => {
    const res = await fetch("/api/agents/install", {
      method: "POST",
      body: JSON.stringify({ agent: agent.id, workspace: workspace.id }),
      signal,
    });
    if (!res.ok) throw new Error("The workspace admin must approve this app.");
  }}
  onOpen={(agent) => router.push(`/agents/${agent.id}`)}
/>
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `AgentTemplate[]` | `defaultAgents` | Catalog: id, name, job, category, apps (name, mark, scope), model (name, mark), rating, installs, optional three-step preview. |
| `categories` | `string[]` | `["Sales", "Support", "Engineering", "Marketing", "Ops"]` | Filter chips, in order. |
| `category` / `defaultCategory` / `onCategoryChange` | `string` | `categories[0]` | Selected team chip, controlled or uncontrolled. |
| `query` / `defaultQuery` / `onQueryChange` | `string` | `""` | Search text; matches name, job, app names and model within the category. |
| `workspaces` | `AgentWorkspace[]` | `defaultWorkspaces` | Install destinations; a single workspace skips step 1. |
| `installed` / `defaultInstalled` / `onInstalledChange` | `string[]` | `[]` | Installed agent ids; those cards show a check and Open. |
| `onInstall` | `(agent, workspace, signal) => Promise<void>` | simulated 1.2s | Real install after access is granted. Reject to show "Could not connect" with Try again; the signal aborts on Cancel, Escape or unmount. |
| `onPreview` | `(agent) => void` | – | Sample-run opened, for analytics. |
| `onOpen` | `(agent) => void` | – | Open an installed agent. |
| `title` | `string` | `"Agent templates"` | Card heading. |
| `description` | `string` | – | One line under the heading; empty string hides it. |
| `labels` | `Partial<AgentGalleryLabels>` | English defaults | Localize every string, including announcements. |
| `className` | `string` | – | Extra class on the root section. |

## Notes for AI agents

- Pass real app/model marks as ReactNode (inline SVG at 16px); mono marks
  should draw with `currentColor` so they follow the theme.
- Keep job lines to one sentence of about 60 characters; the card reserves
  two lines and clamps the rest. Each app scope is the plain-language
  permission shown on the grant step.
- Cards are a fixed 176px height so the grid never jitters: preview shows
  three steps, the grant step fits three apps, extra workspaces scroll.
- Keyboard: arrows/Home/End move between chips and workspaces, Escape
  clears search or returns a card to its summary (cancelling a connect),
  focus moves to each new step's main control, and a polite live region
  announces counts, progress, errors and installs.
- Container queries: two columns from 600px, one below; the header stacks
  below 560px and chips scroll sideways. Full RTL mirroring with logical
  properties; Latin names, ratings and counts stay bidi-isolated.
