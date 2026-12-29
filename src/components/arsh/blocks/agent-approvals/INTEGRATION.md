# Agent approvals

One approval card for agents: the waiting tool call reads like a permission prompt with the tool's mark, the agent's reason and its arguments, and you approve, deny or allow it from now on.

## When to use

- Human in the loop control for agents that call tools with side effects: deploys, emails, database writes, payments and ticket changes.
- An approvals card in an agent console or side panel where one person reviews, edits and decides tool calls quickly, from the keyboard if they like.
- Products that let people turn repeated approvals into standing rules for one agent or a whole workspace.

## When not to use

- Following one agent's steps and tool calls live, with an inline confirm inside the run.
- Connecting tools and setting their permissions up front rather than per call.
- Planning and watching work across agents, rather than gating individual tool calls.
- Approving a code diff with comments.

## Installation

```bash
npx shadcn@latest add @arsh/agent-approvals
```

Installs the block source plus the `arsh-brand-icons` registry dependency (real tool and model marks). The shared Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { AgentApprovals } from "@/components/arsh/blocks/agent-approvals";

export function ApprovalPrompt({ pending, rules }) {
  return (
    <AgentApprovals
      requests={pending}
      rules={rules}
      reviewer="Emma Collins"
      workspace="Northwind"
      onDecision={decision =>
        fetch(`/api/approvals/${decision.requestId}`, {
          method: "POST",
          body: JSON.stringify(decision),
        }).then(response => {
          if (!response.ok) throw new Error("The agent did not get your decision. Nothing ran.");
        })
      }
      onRuleChange={({ type, rule }) => (type === "added" ? saveRule(rule) : deleteRule(rule.id))}
    />
  );
}

// One pending request
const request = {
  id: "req-deploy-web",
  agent: { id: "deploy", name: "Deploy agent", model: "Claude Opus 5.5", provider: "anthropic" },
  tool: { id: "vercel.deploy", name: "Vercel", action: "Deploy to production", brand: "vercel" },
  title: "Run `vercel deploy --prod`",
  summary: "Deploy northwind-web to production",
  reason: "The preview passed all 214 checks and the release window opened at 14:00.",
  args: [
    { key: "project", label: "Project", value: "northwind-web", mono: true },
    { key: "commit", label: "Commit", value: "8f3c2a1", mono: true, editable: false },
    { key: "target", label: "Target", value: "production", mono: true },
  ],
  risk: "high",
  requestedAt: "2026-10-20T14:30:00",
};
```

With no props it plays a simulated sample queue and says so; nothing reaches a real agent.

## API reference

### AgentApprovals

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `requests` | `ApprovalRequest[]` | sample queue | Pending tool calls in queue order. The first one is in focus. Ids added to a later array join the end of the queue. Leave unset for the simulated demo. |
| `rules` | `ApprovalRule[]` | sample rules | Always-allow rules that already skip the ask: `{ id, tool, scope: "agent" \| "workspace", agent?, createdBy?, createdAt? }`. A rule covers a request with the same tool id, and the same agent when its scope is agent. |
| `resolved` | `ResolvedEntry[]` | sample log | Earlier decisions for the log, newest first: `{ id, agentName, tool, summary, outcome, edited?, decidedBy, decidedAt }`. |
| `reviewer` | `string` | `"Emma Collins"` | The person deciding, recorded as `decidedBy`. |
| `workspace` | `string` | `"Northwind"` | Workspace name for the workspace-wide Always allow option and the rules list. |
| `title` | `string` | `"Approvals"` | Heading of the card. |
| `onDecision` | `(decision: ApprovalDecision) => void \| Promise<unknown>` | – | Called for every decision with `{ requestId, outcome, args, edited, ruleId?, decidedBy, decidedAt }`, including requests a new rule covered (outcome `"allowed"`). Return a promise to keep the sending state; a rejection shows the error with Retry and Deny. |
| `onRuleChange` | `(change: { type: "added" \| "removed"; rule: ApprovalRule }) => void` | – | Called when Always allow adds a rule or one is removed. Persist rules here. |
| `labels` | `Partial<AgentApprovalsLabels>` | English | Override any UI string. |
| `className` | `string` | – | Class on the root element. |

### ApprovalRequest

| Prop | Type | Description |
| --- | --- | --- |
| `title` | `string` | The call in plain words, shown large. Wrap code in backticks for the mono face. |
| `summary` | `string` | Short label for the queue row and the log. |
| `reason` | `string` | The agent's one line reason for the call. |
| `tool` | `ApprovalTool` | `{ id, name, action, brand? }`. Rules match on `id`; `brand` picks a built-in mark: vercel, gmail, postgresql, linear, github, sentry or stripe. |
| `args` | `ApprovalArgument[]` | `{ key, label, value, editable? (default true), mono?, multiline? }`. Editable values turn into a field on click. |
| `risk` | `"low" \| "medium" \| "high"` | Shield icon in the status color plus the word. |
| `agent` | `ApprovalAgent` | `{ id, name, model, provider?: "anthropic" \| "openai" \| "google" }`. |
| `requestedAt` | `string` | ISO timestamp; shown as a relative time. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| j / k | Bring the next or previous pending request into focus. |
| a or Enter | Approve the request in focus. Enter approves while focus is on the card region, not on a button or field. |
| d | Deny the request in focus. |
| Enter / Escape | In an argument field, Enter saves and Escape restores (Command or Control with Enter in a multiline field). Focus returns to the value. |
| Tab | Moves through the Rules button, editable values, Deny, Always allow, Approve, queue rows and the Resolved toggle. |
| Arrow keys, Escape | Inside the Always allow menu and Rules popover, move between items and close, with focus back on the trigger. |

## Accessibility

- The request in focus is a group named by its title, inside a region that takes focus after each decision so shortcuts keep working.
- Shortcuts stay quiet in fields, the menu and the popover, so typing an edited value never approves anything.
- Risk and outcomes are an icon plus a word. Every decision, edit, rule change and failure is announced in a polite status region.
- Editable values are buttons named with their label, value and Edit; edited rows add a named Restore button.
- Queue rows are buttons named with agent, summary and risk. The Resolved toggle carries `aria-expanded` and `aria-controls`.

## Motion

- Focus changes crossfade the request (out 100ms, in 200ms from 3px); after a decision the next request rises into place as its row collapses.
- Always allow sends a rule chip up into the Rules button, whose count rolls with tabular numerals; covered rows swap their risk for Allowed by rule and collapse.
- Sending shows a calm pulsing outcome label. Reduced motion drops travel and the chip flight; states and announcements are kept.

## Responsive & RTL

- One card up to 640px wide that fills narrower containers, without horizontal scroll from 320px up.
- Below a 540px container the shortcut hints and queue agent names hide and the card goes borderless full-bleed.
- Below 440px the model name and the word risk drop out, argument labels sit above their values, and the Enter key cap leaves Approve.
- Layout uses logical properties throughout and mirrors cleanly in `dir="rtl"`; Latin names, values and counts stay bidi-isolated.

## Notes for AI agents

- Write `title` as the call itself in a few words and `summary` as a short row label. Backticks in `title` render code in the mono face.
- Set `provider` so the right model mark shows; any other value shows a neutral bot mark.
- Give each permission a stable tool id (`vercel.deploy`, `gmail.send`). Rules match on it.
- Keep the reason to one line and put anything a person might change into `args`; mark fixed values `editable: false`.
- `onDecision` receives the edited argument values; apply those, not the originals, and keep `edited` in your audit trail.
- Always allow approves the focused request and creates the rule; covered requests arrive through `onDecision` with outcome `"allowed"` and the rule id.
