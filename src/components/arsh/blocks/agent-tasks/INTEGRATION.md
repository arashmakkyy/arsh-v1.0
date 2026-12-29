# Agent tasks

A home for background coding agents: start a task on a repository and branch, watch each card move from queued to running to ready for review, and open a pull request from the result.

## When to use

- A product surface where people hand coding tasks to background agents and come back later to review, open a pull request, retry or archive.
- Dashboards for automated maintenance runs, such as dependency upgrades, flaky test fixes or codemods, where each run ends in a branch with a diff and checks.
- Any queue of long running agent jobs where the current step, the elapsed time and a clear finished state matter more than a transcript.

## When not to use

- Following one live agent run in detail, with its plan, tool calls and output — use an agent run view.
- Reading the diff line by line and leaving comments — use a code review view; this block only summarizes the change.
- Pausing for a person to approve a risky action before the agent continues — use an approvals view.
- Scheduled, recurring agent jobs rather than one-off tasks — use a routines view.
- A chat style prompt box without a task list — use a composer.

## Installation

```bash
npx shadcn@latest add @arsh/agent-tasks
```

Installs the block source plus the `arsh-brand-icons` and `arsh-motion-tokens` registry dependencies (real GitHub and model marks, shared motion presets). The shared Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { AgentTasks } from "@/components/arsh/blocks/agent-tasks";

export function BackgroundAgents({ tasks, repositories }) {
  return (
    <AgentTasks
      tasks={tasks}
      repositories={repositories}
      onStart={({ prompt, repo, branch, model }) => api.tasks.create({ prompt, repo, branch, model })}
      onCreatePullRequest={async task => {
        const pr = await api.tasks.openPullRequest(task.id);
        return { number: pr.number, url: pr.html_url };
      }}
      onCancel={task => api.tasks.cancel(task.id)}
      onRetry={task => api.tasks.retry(task.id)}
      onArchive={task => api.tasks.archive(task.id)}
    />
  );
}

// A running task streams its current step; a finished one carries files and checks.
const task = {
  id: "task_8f2",
  title: "Fix the flaky checkout test in CI",
  repo: "arsh-ui/web",
  branch: "fix/flaky-checkout-test",
  baseBranch: "main",
  model: "claude-opus-5-5",
  status: "running",
  startedAt: Date.parse("2026-10-20T09:14:00Z"),
  step: "Running tests",
  steps: [
    { text: "Installed dependencies with pnpm", state: "done", seconds: 38 },
    { text: "Running tests", state: "active" },
  ],
};
```

With no props the block runs a simulated demo and says so to assistive technology.

## API reference

A composer takes the task, a repository, a branch and a model; Start inserts a card at the top that moves through queued, setting up environment and running, with the live step shimmering, until it is ready for review with a diff stat, the changed file count and the checks. Create pull request turns the button into the PR number with the GitHub mark. Filter tabs with rolling counts split the list into all, running, ready for review and merged; each card expands in place to show its step log and changed files, and running tasks can be cancelled, failed or cancelled ones retried and finished ones archived with undo.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tasks` | `AgentTask[]` | – | The tasks to show, newest first. Passing it makes the list controlled: nothing is simulated, every action calls back and you update the tasks. Each task has id, title, repo, branch, model (an id from `models`), status, startedAt (epoch ms) and optionally baseBranch, finishedAt, step (the live line), steps, files, checks (`"passed" \| "failed" \| "pending"`), pullRequest and error. Leave it out for the demo. |
| `repositories` | `Repository[]` | `sampleRepositories` | Repositories for the composer as { name, branches, defaultBranch }. Picking a repository resets the branch to its default. |
| `models` | `AgentModel[]` | `sampleModels` | Models for the composer chip as { id, name, short, provider }, where provider is "anthropic", "openai" or "google" and picks the mark. The first model is the default. The sample list is Claude Opus 5.5, Claude Sonnet 5.5, Claude Fable 5.1, GPT-6.1 Sol and Gemini 4 Argon. |
| `onStart` | `(request: StartRequest) => void \| Promise<void>` | – | Called with { prompt, repo, branch, model } when someone presses Start or Command Enter. Reject to keep the prompt and show an inline error. In the demo it is called before the simulated run begins. |
| `onCreatePullRequest` | `(task: AgentTask) => PullRequest \| Promise<PullRequest>` | – | Opens a pull request for a task that is ready for review and returns { number, url?, state? }. The button shows a spinner while it runs, then morphs into "PR #number open"; with a url the result is a link. Throw to show Try again. Without it the preview simulates PR #482 onwards. |
| `onCancel` | `(task: AgentTask) => void` | – | Called when someone cancels a queued, setting up or running task. In the demo the run stops and the card reads Cancelled. |
| `onRetry` | `(task: AgentTask) => void` | – | Called when someone retries a failed or cancelled task. In the demo the card restarts from queued in place. |
| `onArchive` | `(task: AgentTask) => void` | – | Called when someone archives a finished task. The card leaves the list right away and an Undo line stays for six seconds; undo only restores it locally, so treat archive as reversible on your side. |
| `defaultFilter` | `"all" \| "running" \| "review" \| "merged"` | `"all"` | The filter tab shown first. |
| `labels` | `Partial<AgentTasksLabels>` | English defaults | Override any UI string for localization. |
| `className` | `string` | – | Class on the root element, for width or a max height with your own scrolling. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the task field, the repository, branch and model chips, Start, the filter tabs, then each card's toggle and its actions. |
| Command Enter / Control Enter | In the task field, starts the task. |
| Enter, Space | On a chip, opens its menu. On a card, expands or collapses the step log and changed files. On an action, runs it. |
| Arrow up / Arrow down | Inside an open chip menu, moves between options; Enter picks one and Escape closes the menu and returns focus to the chip. |
| Arrow left / Arrow right, Home, End | On the filter tabs, moves the selection. |

## Accessibility

- Each card's title row is a button with aria-expanded and aria-controls pointing at its details; closed details leave the tab order.
- Status is never color alone: every state pairs an icon with a label, such as Ready for review, Failed or Checks passed, and the live step is read with its status.
- The diff stat has a spoken label (lines added, removed and files changed); each file and step carries a hidden change or state word before it.
- Elapsed time has a spoken label such as Running for 2 minutes 14 seconds, so the compact 2m 14s is never the only form.
- Starting, finishing, cancelling, retrying, archiving and opening a pull request are announced in a polite status region, including that the preview simulates the run and the PR.
- Focus follows the control that replaced the pressed one: Cancel to Retry, Retry to Cancel, a created PR back to its card, and an archived card to its neighbour.
- Chips are Radix dropdown menus with radio items, so the chosen repository, branch and model are announced as checked. Pointer focus draws no ring; keyboard focus uses the shared ring.

## Motion

- A started task grows in at the top on the smooth spring and its background flashes the accent tint once, so the eye lands on it.
- The live step shimmers while the agent works. A new step crossfades in from 3px below. The sweep stops the moment the run stops.
- Filter counts roll with tabular numerals and the tab highlight glides on the segmented control's spring.
- Expanding a card animates height and opacity together; archiving collapses the card so the list closes the gap.
- Reduced motion keeps every state, label, announcement and focus move but drops the sweep, the spinner rotation, the travel and the springs.

## Responsive & RTL

- The block is a single panel up to 760px wide and works from 320px. Layout follows the panel's own width through a container query, not the viewport.
- The composer chips wrap under the task field on narrow panels, the shortcut hint hides below 520px and Start stays at the end of the row.
- Card titles wrap to two lines; the branch truncates first in the meta line; the state line wraps its facts and the actions drop to their own line when there is no room.
- Filter tabs scroll inside their track when all four do not fit, and their counts hide on narrow panels. The expanded details show steps and changed files side by side from 600px and stack below.
- All layout uses logical properties, so `dir="rtl"` mirrors the panel cleanly; Latin task data (repositories, branches, paths, counts) stays bidi-isolated in its own order.

## Notes for AI agents

- Use it for asynchronous agent work that ends in a branch: background coding agents, dependency bots, code migration runs. Pass `tasks` from your store and update them from your backend events (queued, setting-up, running with `step`, then ready with `files` and `checks`).
- Statuses: queued, setting-up and running count as Running; ready waits for review (open or not); merged is final; failed shows `error` as the reason and offers Retry; cancelled offers Retry.
- Keep `step` short and concrete, such as "Reading src/billing/invoice.ts" or "Running tests". Push a matching `steps` entry with state "active" so the expanded log matches the card.
- The diff stat and file count are summed from `files`; do not pass totals. Paths render in a monospace font with the directory muted and truncated first.
- A pull request on the task (`pullRequest`) wins over the local result of `onCreatePullRequest`, so once your data has the PR you can return anything.
- Model ids must exist in `models`; the mark comes from the provider. Use current models only, such as Claude Opus 5.5 or Claude Sonnet 5.5.
- This block lists runs and their outcome. Send people to a code review view for the full diff and to an agent run view for a single live run with its tool calls.
