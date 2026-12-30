# Eval Suite

Run an evaluation suite on a new version of an LLM feature against its baseline: results stream in case by case, and regressions and fixes are called out with the cases behind them.

## When to use

- Regression testing an LLM feature before shipping a new prompt, model or agent version.
- CI style eval dashboards where people need the overall score, the per category picture and the exact cases that broke in one place.
- Triage of failing cases with an LLM judge: read both outputs, check the rubric, then accept the change or file an issue.

## When not to use

- Editing a prompt and trying it on one test case at a time.
- A blind side by side vote between models on a single prompt.
- Following one agent run step by step rather than scoring a suite.

## Installation

```bash
npx shadcn@latest add @arsh/eval-suite
```

## Usage

```tsx
import { EvalSuite } from "@/components/arsh/blocks/eval-suite/eval-suite";

export function SupportAgentEvals({ suite, history }) {
  return (
    <EvalSuite
      suite={suite}
      runs={history}
      onRun={async function* (suite, { signal, started }) {
        const response = await fetch(`/api/evals/${suite.name}/runs`, { method: "POST", signal });
        for await (const event of readEvents(response)) {
          if (event.type === "started") started(event.caseId);
          if (event.type === "scored") yield event.result;
        }
      }}
      onTriage={async (caseId, action) => {
        if (action === "issue") return (await createIssue(caseId)).key;
        await markExpected(caseId);
      }}
    />
  );
}
```

With no props it runs a sample suite (120 cases, simulated on eight workers).

## API reference

### EvalSuite

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `suite` | `EvalSuiteData` | sample suite | Name, candidate { version, model }, baseline { version, model }, judge model, optional categories (row order), rubric criteria scored 1 to 5, cases, and an estimate { costUsd, seconds } shown before the first run. A model is { name, brand?: "claude" \| "openai", mark?: ReactNode }. Each case has id, category, title and its baseline outcome; add input, expected, baselineOutput and baselineScores for a drilldown. |
| `runs` | `EvalRunRecord[]` | sample runs | Earlier runs, oldest first, each { id, label, score, date? } in percent. The sparkline shows the last seven plus the current run and rings the baseline. |
| `onRun` | `(suite, { signal, started }) => AsyncIterable<EvalCaseResult> \| Promise<EvalCaseResult[]>` | simulated | Yield each result { caseId, outcome, output?, scores?, rationale?, error?, costUsd? } as it is scored, or resolve all at once. Call started(caseId) for in-flight cells. Stop aborts the signal. Throw for the failed state with Try again. |
| `onTriage` | `(caseId, action: "expected" \| "issue") => void \| string \| Promise<void \| string>` | simulated | Return an issue key for "issue"; reject to restore the buttons. |
| `defaultFilter` | `"all" \| "failed" \| "regressions" \| "improved"` | `"regressions"` | Filter the case list opens with. |
| `labels` | `Partial<EvalSuiteLabels>` | English | Override any UI string. |
| `className` | `string` | – | Class on the root element. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Run, run history, case filter, each case row, Show more, triage buttons. |
| Enter, Space | Run / Stop; open or close a case drilldown; triage. |
| Arrow left / right | Move in the case filter; step through run history. |
| Home / End | First / last filter or run. |
| Escape | Return the history readout to the latest run. |

## Accessibility

- Each category row is one image with a full text summary, so the cells never become individual announcements.
- Outcomes never rely on color: pass, fail and error have distinct glyphs, a regression is the only solid cell, and rows spell out both outcomes in hidden text.
- Case rows with a drilldown are buttons with aria-expanded; the filter is a radio group with roving focus; run history is a slider with a value text.
- Run start, finish, stop, failure and triage are announced in a polite status region, including simulated runs.

## Motion

- Cells tint as results arrive and in-flight cases pulse; bars fill and tint green or red when the run finishes; deltas appear with the final score.
- The current run lands on the sparkline as a final segment and dot.
- Reduced motion keeps every state and announcement without pulsing.

## Responsive & RTL

- The card is 760px wide at most. Below 680px cells move under the category label; below 480px they wrap into two rows and the model chips become an aligned table.
- The summary goes from three columns to two at 620px and one at 420px; the two outputs stack below 560px; rubric bars move under their labels below 480px.
- Fully logical RTL: layout mirrors, Latin model names, versions and numbers stay bidi-isolated, and the sparkline keeps chronological order.

## Notes for AI agents

- Score is the pass rate over all cases in percent; the delta compares it with the baseline pass rate from each case's baseline outcome. A regression passed on the baseline and does not pass now; improved is the reverse.
- Stream results from onRun as an async iterable for the live grid; results may arrive in any order.
- Rubric scores are 1 to 5 per criterion for both baselineScores and result scores; rubric bars reuse the category bar with the baseline as ghost tick.
- When the two replies share little wording, the drilldown shows both in full without diff highlights.
- Pass brand "claude" or "openai" for built-in model marks, or any inline SVG as mark.
