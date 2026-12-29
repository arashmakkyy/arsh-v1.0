# Enrich column

An AI enrichment column for a data table, where one prompt runs down every row and each cell shimmers while it works, then settles into a value with its source or a failure you can retry.

## When to use

- Enriching a list of companies or leads with facts an agent can look up (headcount, funding, tech stack).
- Classifying or summarizing rows with one prompt, with a visible source per answer.
- Showing per-row AI progress with stop, re-run and retry in a CRM, sales tool or internal admin.

## When not to use

- Large spreadsheets with many columns and editing; use Data grid and add an AI column there.
- A single question over a dataset; use Ask your data.
- A log of one agent's tool calls; use Tool call.

## Installation

```bash
npx shadcn@latest add @arsh/enrich-column
```

Requires the Arsh foundation tokens in the host app, plus the `arsh-motion-tokens` and `arsh-brand-icons` registry dependencies (installed automatically). npm dependencies: `motion`, `lucide-react`.

## Usage

```tsx
import { EnrichColumn } from "@/components/arsh/components/enrich-column";

<EnrichColumn
  title="Pipeline"
  rows={accounts.map((account) => ({ id: account.id, name: account.name, domain: account.domain }))}
  defaultColumn={{ name: "Headcount and funding", prompt: "Find the headcount and latest funding round" }}
  enrich={async (row, { prompt, signal, setActivity }) => {
    setActivity(`Searching for ${row.name}`);
    const response = await fetch("/api/enrich", {
      method: "POST",
      body: JSON.stringify({ domain: row.domain, prompt }),
      signal,
    });
    if (!response.ok) throw new Error("No source found");
    return response.json(); // { value, source: { label, href } }
  }}
  onCellChange={(row, cell) => cell.status === "done" && save(row.id, cell)}
/>
```

With no props it runs a simulated sample of five companies (Linear, Vercel, Notion, Figma, Retool); Retool fails so the retry state is visible. Pass `autoRun={false}` to wait for the Run column button.

## API reference

### EnrichColumn

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `"Target accounts"` | The table's name in the top bar. |
| `rows` | `EnrichColumnRow[]` | five sample companies | Rows to enrich: `{ id, name, domain?, logo? }`. Logos render at 16px; pass real brand marks from `lib/brand-icons`. |
| `defaultColumn` | `{ name: string; prompt: string }` | Headcount and funding | The AI column's name and prompt on first render; editable from the column header. |
| `onColumnChange` | `(column) => void` | – | Called when the person saves an edited column. Saving re-runs every row. |
| `enrich` | `(row, context) => Promise<{ value, source? }>` | local simulation | Fills one cell. Context carries `prompt`, `column`, an `AbortSignal`, the `attempt` number and `setActivity(text)` for the shimmering label. Reject to mark the cell failed with the error's message. |
| `initialCells` | `Record<string, EnrichColumnCell>` | – | Values you already have, keyed by row id. |
| `concurrency` | `number` | `2` | How many cells run at once; workers start 140ms apart. |
| `autoRun` | `boolean` | `true` with the simulation, `false` with `enrich` | Runs the column once when it first scrolls into view, if no cell has a value yet. |
| `model` | `{ name, detail?, mark? } \| null` | Claude Haiku 5.5, Web search | The model shown in the footer. Pass `null` to hide it. |
| `editable` | `boolean` | `true` | Shows the edit control on the AI column header. |
| `note` | `string` | `"sample data"` with the simulation | A short note after the row count. |
| `labels` | `Partial<EnrichColumnLabels>` | English defaults | Override any UI string (company, run/stop, queued, failed, retry, editor labels, footer counts). |
| `onCellChange` | `(row, cell) => void` | – | Called whenever a cell changes state (queued, running, done, failed). |
| `onRunComplete` | `(cells) => void` | – | Called when a run settles, with every cell. |
| `className` | `string` | – | Class on the root. |

Cell states: `idle` (Not run), `queued`, `running` (shimmering activity), `done` (value + source link), `failed` (reason + Retry).

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through Run column, the column's edit control, each row's run or retry control and source links. Row controls appear on focus. |
| Enter / Space | Runs, stops or re-runs the column, runs one row, or retries a failed cell. |
| Cmd/Ctrl + Enter | Saves the edited column and re-runs it. |
| Escape | Closes the column editor without saving and returns focus to the edit control. |

## Accessibility

- A real table: the company is a row header and the AI column's name and prompt are its column header.
- Every cell state pairs an icon with text (Queued, a shimmering activity, the value, Failed with a reason), never color alone.
- A polite live region announces runs, stops and the final count, and says when values are simulated and nothing was sent.
- Icon buttons carry labels that name the row (Run Linear, Retry Retool); source links say they open a new tab.

## Motion

- Cell swaps are one crossfade in a shared grid cell: old content out in 100ms, new in 160ms with a 2px rise. Nothing changes size.
- Status icons crossfade with a bounce-free scale; the running label uses a calm text shimmer.
- The editor opens with a critically damped height spring (no bounce).
- Reduced motion keeps every state and cuts travel; the spinner slows down and the shimmer stops.

## Responsive & RTL

- Fluid up to 744px. Below 560px the table stacks: domain, source text and model detail fold away (the source keeps its arrow link), and each value sits under its company.
- Below 440px the gutters tighten and failure reasons hide behind the Failed label.
- On touch screens the row run controls stay visible since there is no hover.
- Fully logical RTL: columns, controls and counts mirror; Latin values, domains and sources are bidi-isolated so punctuation stays trailing.

## Notes for AI agents

- Use for AI-filled columns in tables of accounts, leads, documents or tickets, where one prompt runs per row.
- Pass a real `enrich` function and honor the `AbortSignal`; throw an `Error` with a short message to show a failed cell with retry.
- Persist values with `onCellChange` and feed them back through `initialCells` on the next render.
- Keep values to one short line; the cell truncates with an ellipsis and shows the full value on hover.
- Row logos must be real brand marks from `lib/brand-icons` (declare `arsh-brand-icons`); never approximate a logo geometrically.
