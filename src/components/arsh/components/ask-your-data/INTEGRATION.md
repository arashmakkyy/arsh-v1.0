# Ask Your Data

A natural language to chart card: you ask a question, PostgreSQL streams into a collapsible, syntax highlighted panel, the query runs with a rolling row count, and the answer builds as stacked bars, lines or a table, with a one line insight streamed in underneath.

## When to use

- Letting people ask product or business questions in plain words and see a chart, with the SQL one click away to verify or copy.
- Embedding an analytics answer in a dashboard card, an admin page or an AI assistant's result view.
- Teaching or auditing text to SQL, where showing the generated query builds trust.

## When not to use

- Use bar-chart or line-chart when the query is fixed and there is no question to ask.
- Use tool-call to show a database query as one step inside a longer agent transcript.
- Use sql-editor when people write and tune queries by hand.

## Installation

```bash
npx shadcn@latest add @arsh/ask-your-data
```

Installs the component files plus the `arsh-motion-tokens` and `arsh-brand-icons` registry dependencies (the default PostgreSQL source mark). The Arsh foundation tokens (`foundation.css`) must already be present in the host app; they are never overwritten by this item. Runtime dependencies: `motion`, `lucide-react`.

## Usage

```tsx
import { AskYourData } from "@/components/arsh/components/ask-your-data/ask-your-data";

// Self playing preview with sample data
<AskYourData />

// Wired to your model and a read only database role
export function Explore() {
  return (
    <AskYourData
      source={{ name: "analytics", dialect: "PostgreSQL" }}
      generateSql={(question, { signal }) => streamSql(question, { signal })}
      runQuery={async (sql, { signal, onProgress }) => {
        const res = await fetch("/api/query", { method: "POST", body: JSON.stringify({ sql }), signal });
        if (!res.ok) throw new Error(await res.text());
        const { rows, ms } = await res.json();
        onProgress(rows.length, rows.length);
        return {
          title: "Weekly signups by plan",
          categories: weeksOf(rows),
          series: seriesByPlan(rows),
          rowCount: rows.length,
          durationMs: ms,
        };
      }}
      onResult={(result, { sql }) => saveToHistory(result.title, sql)}
    />
  );
}
```

## API reference

### AskYourData

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `question` | `string` | – | Controlled question text. Pair with `onQuestionChange`. |
| `defaultQuestion` | `string` | `"Weekly signups by plan"` | Starting question when uncontrolled; `autoRun` asks it. |
| `onQuestionChange` | `(question: string) => void` | – | Called as the person types or picks a suggestion. |
| `placeholder` | `string` | `"Ask a question about your data"` | Placeholder for the empty field. |
| `source` | `{ name: string; dialect?: string; mark?: ReactNode }` | `{ name: "analytics", dialect: "PostgreSQL" }` | The database the question runs against. Pass `mark` to render your database logo in the source chip; the Generated SQL row shows the PostgreSQL logo. |
| `suggestions` | `string[]` | three sample questions | Questions offered in the empty state and after a question that matches no data. Pass `[]` to hide them. |
| `generateSql` | `(question, { signal, source }) => Promise<string \| AsyncIterable<string>> \| string \| AsyncIterable<string>` | – | Writes SQL for the question. A whole string streams in four words a tick at a fixed final size; an async iterable grows the panel with model chunks. Respect `signal`: Stop aborts it. Without it a sample model answers. |
| `runQuery` | `(sql, { signal, onProgress, question }) => Promise<AskYourDataResult>` | – | Runs the SQL (read only) and returns a chart ready result. Call `onProgress(rowsScanned, totalRows?)` to roll the count; passing the total reserves its width. Throw to show the database error. Without it sample data answers. |
| `onResult` | `(result, { question, sql }) => void` | – | Called once a result is charted. |
| `onError` | `(error, { question, stage: "sql" \| "query" }) => void` | – | Called when writing or running fails. Not called when the person stops a run. |
| `chart` | `"bar" \| "line" \| "table"` | – | Controlled view. Pair with `onChartChange`. |
| `defaultChart` | `"bar" \| "line" \| "table"` | `"bar"` | View for results that do not set `result.chart`. |
| `onChartChange` | `(chart) => void` | – | Called when the person switches the view. |
| `autoRun` | `boolean` | `true` without `generateSql` | Asks the starting question once the card is 35% on screen. Off by default when you wire a real model. |
| `keepSqlOpen` | `boolean` | `false` | Keeps the SQL panel open after the query starts. Once the person opens or closes the panel, their choice wins. |
| `labels` | `Partial<AskYourDataLabels>` | English defaults | Override any UI string for i18n. |
| `className` | `string` | – | Class on the card. |

### AskYourDataResult

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` (required) | `string` | – | Chart title, such as "Weekly signups by plan". |
| `subtitle` | `string` | – | Quiet line under the title. |
| `categories` (required) | `string[]` | – | X axis labels in order. Labels thin out on narrow cards. |
| `series` (required) | `{ id; label; values; color? }[]` | – | One entry per plan, region or metric, one value per category. Colors default to the built in blue, purple, amber and teal palette derived from the foundation tone tokens. |
| `stacked` | `boolean` | `true` | Series add up: bars stack, legend/tooltip/table show totals. `false` groups bars side by side. |
| `legendValue` | `"sum" \| "last" \| "none"` | `"sum"` when stacked, else `"none"` | What follows each legend label. |
| `chart` | `"bar" \| "line" \| "table"` | – | View to open on for this result. |
| `categoryLabel` | `string` | `"Category"` | Header of the table's first column, such as "Week". |
| `formatValue` | `(value: number) => string` | en-US grouping | Formats axis ticks, legend totals, tooltip and table cells. |
| `insight` | `string` | – | One or two sentences that read the chart; streams in under it. |
| `rowCount` | `number` | – | Rows returned, shown in the SQL meta. |
| `durationMs` | `number` | – | Query time, shown as `214ms`. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter | In the question field, asks the question. While writing or running, the same button stops the run. |
| Escape | In the question field, stops a run in progress. |
| Tab | Moves through the field, Ask, the Generated SQL row, Copy SQL, the code block (scrollable), the chart switch, the chart, and suggestions or Try again. |
| Enter, Space | On the Generated SQL row, opens or closes the SQL. |
| Left, Right, Home, End | On the chart, moves the readout between categories; on the chart switch, changes the view. Direction aware in RTL. |
| Escape (chart) | Clears the chart readout. |

## Accessibility

- A polite live region narrates the run: writing SQL, running the query, then the chart title, row count and insight. Without `generateSql` and `runQuery` it adds "Simulated with sample data, nothing was queried."
- Status is never color alone: a spinner, a drawn check or an alert sits beside a text label in the SQL row and the stage header.
- The SQL row is a real button with `aria-expanded` and `aria-controls`, labelled with its title and meta. Text not yet streamed is hidden from assistive technology.
- The chart is a focusable group: arrow keys move a readout that is announced, such as "Aug 10: Free 61, Pro 26, Team 10, Enterprise 2, total 99". The table view keeps real table semantics with column and row headers.
- The stage sets `aria-busy` while working. The field border shifts to the accent on focus; every other control uses the shared keyboard ring.

## Motion

- SQL streams four tokens every 34ms, each chunk fading in over 140ms. The full query is laid out invisibly first, so the panel holds its final size.
- The SQL panel opens and folds over 300ms; it folds once the query starts, before the chart builds.
- Bars rise from the baseline in 320ms with at most 180ms of stagger; lines draw in 460ms. Switching views crossfades in a fixed area.
- The row count rolls in tabular numerals in reserved width. The insight streams four words a tick with its height reserved.
- Reduced motion shows SQL and insight whole and drops the bar rise, line draw, spinner and breathing skeleton.

## Responsive & RTL

- Container aware: below 520px the card goes full bleed (no border or radius, content flush to the container padding), the source keeps only its icon, the SQL meta shortens to the row count, the chart switch moves into the result above the legend, and the stage grows to fit wrapped legend and insight lines.
- X axis labels thin out to keep 46px apart; wide SQL lines and tables scroll inside their own wells; the tooltip flips to whichever side of the column has room.
- Touch: tap or drag across the chart to read values; vertical scrolling still passes through.
- All layout uses logical properties, so `dir="rtl"` mirrors the card; SQL code itself stays left to right. Light and dark (`.dark` and `[data-theme="dark"]`) and all accent presets resolve through foundation tokens.

## Notes for AI agents

- Wire `generateSql` to your model with the schema in the prompt and `runQuery` to a read only role with a statement timeout. Always honour `signal` so Stop really cancels both steps.
- Return SQL as an async iterable of model chunks for true streaming, or a whole string for the paced reveal.
- Shape rows into categories and series in `runQuery`. Keep series to four or fewer for the default palette; set `stacked: false` for rates or averages so totals are not shown.
- Let the model write the insight from the returned rows, with concrete numbers. Do not invent numbers that are not in the result.
- Throw from `runQuery` with the database message to show it verbatim in the error state with Try again.
- Pass a real database logo via `source.mark` for the source chip; the Generated SQL row uses the PostgreSQL logo from `arsh-brand-icons`.
