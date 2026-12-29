# Training Run

A fine-tuning job card where a live train and validation loss curve draws across a fixed step axis that doubles as the epoch progress bar. It shows the learning rate, elapsed time, ETA and the latest evals and checkpoints, has Pause and Cancel while it runs, and ends in results with a Deploy button.

## When to use

- A fine-tuning or training job page in an AI platform, where people watch loss, pause, cancel and deploy.
- An eval or distillation run that reports a loss curve, checkpoints and a final score.
- A product onboarding step that trains a custom model on the customer's data and ends in a deploy.

## When not to use

- A generic multi-series chart with no job lifecycle: use a line chart.
- A short agent task with steps rather than a loss curve: use an agent status row.
- Explaining how training works conceptually: use model-training.

## Installation

```bash
npx shadcn@latest add @arsh/training-run
```

Installs the component files plus its registry dependency (`arsh-brand-icons`). The shared Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { TrainingRun, QwenColorMark, HuggingFaceMark } from "@/components/arsh/training-run";

export function FineTuneJob({ job }: { job: Job }) {
  return (
    <TrainingRun
      status={job.status}
      name={job.outputName}
      model={{ name: "Qwen3.8 Max", mark: <QwenColorMark /> }}
      details={["LoRA r16", "8× H200"]}
      dataset={{ name: "arshwork/support-tickets-oct", examples: 48210, mark: <HuggingFaceMark /> }}
      step={job.step}
      totalSteps={job.totalSteps}
      epochs={job.epochs}
      loss={job.loss}
      learningRate={job.learningRate}
      elapsed={job.elapsedSeconds}
      eta={job.etaSeconds}
      events={job.events}
      error={job.error}
      onPause={() => api.pause(job.id)}
      onResume={() => api.resume(job.id)}
      onCancel={() => api.cancel(job.id)}
      onRetry={() => api.retry(job.id)}
      onDeploy={(signal) => api.deploy(job.id, { signal })}
    />
  );
}
```

With no props it plays a simulated LoRA run of Qwen3.8 Max; `scenario="oom"` fails once at step 940 so the retry path can be seen.

## API reference

### TrainingRun

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `status` | `"queued" \| "running" \| "paused" \| "completed" \| "failed" \| "cancelled"` | – | Where the job is. Running with no loss samples reads as starting up. Leave it out to play the built-in simulation. |
| `name` | `string` | `"Fine-tuning job"` | The job or output model name. |
| `model` | `{ name: string; mark?: ReactNode }` | Qwen3.8 Max with its mark | The base model. The mark renders at 24px. |
| `details` | `string[]` | `[]` | Short facts after the model name, such as `["LoRA r16", "8× H200"]`. |
| `dataset` | `{ name: string; examples?: number; mark?: ReactNode }` | – | The training data, shown in the footer with an optional 14px mark. |
| `step` | `number` | `0` | Optimizer steps done. |
| `totalSteps` | `number` | `1` | Steps in the whole run. Fixes the x axis so the curve never rescales mid-run. |
| `epochs` | `number` | `1` | Number of epochs. The axis splits into one band and one progress segment per epoch. |
| `loss` | `{ step: number; train?: number; val?: number }[]` | `[]` | Loss samples, oldest first. Train is drawn raw (faint) and smoothed; validation joins its own samples. |
| `learningRate` | `number` | – | The current learning rate, shown as 1.84e-4. |
| `elapsed` | `number` | – | Seconds of training so far, excluding pauses. |
| `eta` | `number` | – | Estimated seconds left. While queued it reads as About 18m 40s. |
| `events` | `{ id: string; kind: TrainingEventKind; label: string; step?: number }[]` | `[]` | The event log, oldest first. The newest three show; kinds are start, checkpoint, eval, epoch, info, warning, error and done. |
| `metrics` | `{ label: string; value: string; hint?: string }[]` | – | Up to four results that replace the live stats on completion. Defaults to validation loss, train loss, steps and duration. |
| `activity` | `string` | – | A line over the empty chart while queued or starting. |
| `error` | `string` | – | Why the run failed, shown in the footer in place of the dataset. |
| `onPause` / `onResume` | `() => void` | – | Shows Pause while running / Resume while paused. |
| `onCancel` | `() => void` | – | Shows Cancel while queued, running or paused. Called after a second press on Confirm cancel within 3 seconds. |
| `onRetry` | `() => void` | – | Shows Retry when the run failed. |
| `onRestart` | `() => void` | – | Shows Run again after a run completes, fails or is cancelled. |
| `onDeploy` | `(signal: AbortSignal) => Promise<{ endpoint?: string } \| void>` | – | Shows Deploy on completion. The button loads while the promise runs, then the footer shows the endpoint with a copy button; a rejection shows its message and Retry deploy. Aborted if the card unmounts or the run leaves completed. |
| `notice` | `string` | – | A one-off message for screen readers, such as the result of an action. |
| `scenario` | `"healthy" \| "oom"` | `"healthy"` | Demo only, when status is left out: oom fails once at step 940. |
| `labels` | `Partial<TrainingRunLabels>` | – | Overrides for every UI string, for localization. |
| `className` | `string` | – | Extra class on the card. |

### useTrainingRunSimulation

Returns every TrainingRun prop for a simulated run. Options: `scenario` (`"healthy" | "oom"`, default `"healthy"`) and `active` (default `true`; freezes the simulation while false, e.g. off screen).

Real marks: import `QwenColorMark`, `MetaColorMark` or `HuggingFaceMark` from the component, or pass your own SVG as `model.mark`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the loss chart and the footer actions. |
| Left / Right | On the focused chart, steps through samples; the legend shows that step's train and validation loss. |
| Shift + Left / Right | Jumps ten samples. |
| Home / End | Jumps to the first or latest sample. |
| Escape | Clears the inspected step. |
| Enter / Space | Activates the focused action. Cancel needs a second press on Confirm cancel. |

## Accessibility

- A polite live region announces status changes (Queued, Training, Paused, Completed, Failed, Deployed) and any notice, never every step.
- Status is an icon plus a label, never color alone; the failure reason is text in the footer and in the event log.
- The chart is a labelled group whose name carries the current step and both losses; the arrow keys inspect samples and the legend reads them out visually.
- Cancel is a two-step action so a stray press never stops a long run. Deploy keeps focus while loading.
- Stats are a description list; event steps and numbers use tabular numerals.

## Motion

- The curve and epoch segments ease toward each new sample (exponential, 120ms), so data arriving in bursts still draws at an even pace. A rollback or reset jumps instantly.
- The y axis is fixed from the first samples and the x axis spans the whole run, so nothing rescales mid-run.
- Reduced motion: the curve jumps to each sample and the spinner stops.

## Responsive & RTL

- Fills its container up to 640px. Under 440px the card padding drops to 16px and the border drops, stats go to two columns, the legend shortens Validation to Val, event steps hide and the footer stacks context over actions.
- The chart measures its width and redraws at true pixel size, so strokes stay 2px crisp at any width. Touch drag scrubs the chart horizontally while vertical swipes still scroll.
- Logical properties throughout; the chart mirrors in RTL while Latin names, steps and numbers stay bidi-isolated in reading order.

## Notes for AI agents

- Use for one fine-tuning or training job: model, dataset, live loss, controls and deploy. For a list of jobs, render one compact row per job and open this card for the selected one.
- Pass `totalSteps` and `epochs` from the job config so the axis is right from the first sample. Send `loss` as it streams; there is no need to throttle, the card smooths it.
- Each control only appears when its callback is passed, so a read-only monitor needs only data props.
- Primary actions (Resume, Retry, Deploy) use the accent; only Confirm cancel uses danger.
- Comfortable up to a few thousand samples; for longer runs, downsample to about 500 points before passing `loss`.
