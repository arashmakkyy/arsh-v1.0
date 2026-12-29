# Tool Call

A tool call row for agent transcripts: the tool's mark, the call in plain words, a live state while it runs, and the input and output a click away, with approval and retry when needed.

## When to use

- Showing what tools an AI agent used inside a chat or agent transcript, with the arguments and results one click away.
- Human in the loop actions where a call must be allowed or denied inline before it runs, such as posting a message or writing to a database.
- Making failures recoverable in place: a timed out query with its reason and a Retry button.
- Debug and audit views where developers need to copy exact tool inputs and outputs.

## When not to use

- Use an agent run component for a full multi step run with a plan, a timeline and live logs rather than inline rows in a message.
- Use an approvals queue for pending approvals across many agents and runs.
- Use a research run when the work is mostly web research with sources and a streamed report.
- Use an MCP servers manager to manage which tools an agent can reach, not to show individual calls.

## Installation

```bash
npx shadcn@latest add @arsh/tool-call
```

Installs the component files plus its registry dependencies (`arsh-brand-icons` for the real tool marks and `arsh-motion-tokens`). The shared Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { ToolCall, ToolCallGroup } from "@/components/arsh/tool-call";

// One call on its own
<ToolCall
  tool="github"
  title="Searched issues in arsh-ui/web"
  titles={{ running: "Searching issues in arsh-ui/web" }}
  status="success"
  input={{ repo: "arsh-ui/web", query: "is:open label:release-blocker" }}
  output={{ type: "list", items: [{ lead: "#1284", title: "Checkout button stays disabled after a coupon is removed", tag: "checkout" }] }}
  durationMs={1180}
/>

// Every call from one assistant turn, wired to your agent loop
export function ToolCalls({ calls, working, agent }) {
  return (
    <ToolCallGroup
      calls={calls}
      active={working}
      onApprove={call => agent.approve(call.id)}
      onDeny={call => agent.deny(call.id)}
      onRetry={call => agent.retry(call.id)}
    />
  );
}
```

## API reference

### ToolCall

One inline tool call for an agent or chat transcript: the tool's mark, a verb phrase, quiet meta and a status icon. Clicking the row springs it open into Input (the arguments) and Output (a readable result), each with a copy button. Awaiting approval it shows inline Allow and Deny; on an error it shows the reason and Retry. With no props it renders a sample GitHub search.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | – | Stable id for the call. A group uses it as the React key, so a call that changes status keeps its row and its open state. |
| `tool` | `"github" \| "linear" \| "postgres" \| "slack" \| "gmail" \| "web" \| { name: string; mark: ReactNode }` | – | Which tool ran. The built in ids draw the real brand mark (web draws a globe for web search); a custom tool passes its own name and a 16px mark. |
| `title` | `string` | – | The settled verb phrase, such as "Searched issues in arsh-ui/web". Keep it to one line; it truncates. |
| `titles` | `Partial<Record<ToolCallStatus, string>>` | – | Phrasing per status, such as { running: "Searching issues in arsh-ui/web", approval: "Post a summary to #release" }. Falls back to title. |
| `status` | `"running" \| "success" \| "error" \| "approval" \| "denied"` | – | Running shimmers the title with a spinner; success shows a check, the summary and the duration; error shows the reason and Retry; approval shows Allow and Deny on an accent outline; denied shows that the call never ran. |
| `input` | `Record<string, ToolCallValue>` | – | The arguments the model passed, shown as a mono key and value list with a copy button. |
| `output` | `{ type: "list"; items } \| { type: "table"; columns; rows } \| { type: "json"; value } \| { type: "text"; text }` | – | What came back. Lists show a number, a title and a tag per row; tables and JSON (with a syntax tint) fold after five rows or ten lines behind "Show 18 more lines". Copy gives JSON, lines or tab separated rows. |
| `summary` | `string` | – | Quiet meta before the duration, such as "4 results". Derived from the output when left out (results, rows, fields). |
| `message` | `string` | – | One line under the title: the error reason, or what allowing the call will do. |
| `durationMs` | `number` | – | How long the call took, shown as 640ms or 1.2s with tabular numerals. The group header shows the total. |
| `defaultOpen` | `boolean` | `false` | Opens the Input and Output panel on first render. |
| `open` | `boolean` | – | Controls the panel. Pair with onOpenChange. |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the row is opened or closed. |
| `onApprove` | `() => void` | – | Allow on a call awaiting approval. Update status yourself (usually to running, then success). Without it the preview simulates the call and says so to assistive technology. |
| `onDeny` | `() => void` | – | Deny on a call awaiting approval. Without it the call is marked denied locally. |
| `onRetry` | `() => void` | – | Retry on a failed call. Without it the preview simulates a successful retry. |
| `renderOutput` | `(call: ToolCallData) => ReactNode \| undefined` | – | Draws a custom result for a successful call inside the Output well, such as a chart or a file preview. Return undefined to fall back to the built in view. |
| `labels` | `Partial<ToolCallLabels>` | – | Overrides for every UI string (Input, Allow, Using {count} {tools}, …) for localization. |
| `className` | `string` | – | Class on the call's outer element. |
| `style` | `CSSProperties` | – | Inline style on the call's outer element. |

### ToolCallGroup

Several calls from one assistant turn under a quiet header, "Used 4 tools", with an overlapping stack of the tools' marks and the total duration. Opening it staggers the rows in; while the agent works the header reads "Using 3 tools" with a shimmer. A call that needs a decision opens a closed group, and the group folds itself away once every call has finished unless the person has opened or closed anything.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `calls` | `ToolCallData[]` | `four settled sample calls` | The calls in order, each with id, tool, title, status and optional titles, input, output, summary, message and durationMs. Append to the array as the agent starts new calls; each new row grows in. |
| `active` | `boolean` | `any call running` | The agent is still working in this turn, so the header keeps saying "Using" between calls instead of flickering to "Used". |
| `defaultOpen` | `boolean` | `open while any call is running, waiting or failed` | Whether the list is open on first render. A finished transcript starts folded. |
| `open` | `boolean` | – | Controls the list. Pair with onOpenChange. Calls that need a decision only open the group on their own when it is uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the header is toggled or the group folds itself. |
| `autoCollapse` | `boolean` | `true` | Folds the list 450ms after every call has finished, so the answer reads right under "Used 4 tools". Skipped once the person has opened or closed the group or any row. |
| `onApprove` | `(call: ToolCallData) => void` | – | Allow on a call awaiting approval. |
| `onDeny` | `(call: ToolCallData) => void` | – | Deny on a call awaiting approval. |
| `onRetry` | `(call: ToolCallData) => void` | – | Retry on a failed call. |
| `renderOutput` | `(call: ToolCallData) => ReactNode \| undefined` | – | Custom result renderer applied to every successful call in the group. |
| `labels` | `Partial<ToolCallLabels>` | – | Overrides for every UI string, shared with the rows. |
| `className` | `string` | – | Class on the group's outer element. |
| `style` | `CSSProperties` | – | Inline style on the group's outer element. |

### ToolCallData

The shape of one call, shared by ToolCall props and ToolCallGroup calls: required `id`, `tool`, `title` and `status`, plus optional `titles`, `input`, `output`, `summary`, `message` and `durationMs`, as documented above.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the group header, each call row, a row's Allow, Deny or Retry buttons, and inside an open row its copy buttons and the show more control. |
| Enter, Space | On the group header, opens or closes the list. On a call row, opens or closes Input and Output. On Allow, Deny, Retry, copy and show more, activates them. |

## Accessibility

- The group header and every call row are real buttons with aria-expanded and aria-controls; a row's name reads the tool, the verb phrase and the status, such as "GitHub: Searched issues in arsh-ui/web Done, 4 results, 1.2s".
- Status is never color alone: each status has its own icon shape (spinner, check, alert, shield, ban), failed and waiting calls show a reason line, and the row name spells the status out.
- Each call announces its status changes through a polite live region, including that the preview only simulates an action when no handler is passed.
- Allow, Deny and Retry are labelled with the call they act on, such as "Allow: Post a summary to #release".
- The input list is a description list; tables keep table semantics with column headers. Folded rows and lines are hidden from assistive technology until shown.
- Copy buttons confirm success or failure in place and through a live region, without changing width.
- Pointer focus draws no ring; keyboard focus shows the shared ring, inset inside rows so it is never clipped.

## Motion

- Opening a row, opening the group and showing more lines animate height on the critically damped smooth spring, with a short opacity fade; chevrons turn on a short CSS transition.
- Opening the group staggers its rows in 20ms apart with a 6px settle. Rows appended by a live run grow in from zero height instead, so nothing below them jumps.
- Status icons trade places with a snappy scale and fade; the success check draws itself once. The running title uses the text shimmer and settles to solid when the call finishes.
- Reduced motion removes the stagger, spinner rotation, shimmer travel and springs. Panels, rows and statuses change immediately and every label, announcement and focus path stays.

## Responsive & RTL

- Rows are container aware: below 440px the meta is hidden, the reason line wraps, and Allow, Deny and Retry move under the reason so the title keeps its width.
- Under 440px the Input and Output panel drops its title indent and uses the full row width; wide JSON and tables scroll inside their own well, never the page.
- Rows are at least 42px tall; the whole row is the tap target for opening it.
- Layout uses logical properties throughout, so the card mirrors cleanly in RTL; Latin titles, meta and mono input/output stay bidi-isolated and left-to-right.

## Notes for AI agents

- Use ToolCallGroup for the tool calls of one assistant turn and ToolCall for a single call shown on its own. Render the group between the assistant's intro sentence and its answer.
- Append calls to the array as the agent starts them and change status in place; keep ids stable. Pass active while the agent is still working so the header does not flicker between calls.
- Give each call a past tense title and a present tense titles.running, and for approval calls an imperative titles.approval ("Post a summary to #release") plus a message saying what allowing will do.
- Pick the output type that reads best: list for search results and issues, table for SQL rows, json for structured API responses, text for a sent message or a short log. Use renderOutput for anything richer.
- Approve, deny and retry handlers should update the call's status; the component never changes status itself when a handler is passed. Without handlers it simulates locally, which suits previews only.
- Brand marks are sample content and never imply endorsement. For tools without a built in mark pass { name, mark } with a 16px inline SVG.
