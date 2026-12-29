# Call Insights

A sales call insights card where talk time, flagged pricing, competitor and objection moments, an AI summary and owned next steps sit in one view. Selecting a moment plays its quote, and checking off next steps lowers the deal risk.

## When to use

- A deal page that shows the latest sales call with talk ratio, flagged moments, summary and next steps.
- A call review queue for sales managers who coach on talk time and objection handling.
- A research or support tool that recaps a recorded customer call with jump-to-quote clips.

## When not to use

- Full transcript reading or editing: use a transcript block instead.
- An internal meeting recap without a prospect or deal: use a meeting summary block.
- A pipeline overview across many deals: use a table such as crm-contacts.

## Installation

```bash
npx shadcn@latest add @arsh/call-insights
```

The item installs its source files plus the `arsh-brand-icons` registry dependency. It expects the Arsh foundation tokens (`foundation.css`) to already be present in the host app.

## Usage

```tsx
import { CallInsights } from "@/components/arsh/blocks/call-insights";

export function DealCall({ call, transcript, audio }) {
  return (
    <CallInsights
      call={{ title: "Data platform evaluation", company: "Ramp", date: "Oct 22, 2026", duration: 2052 }}
      speakers={transcript.speakers}
      moments={transcript.moments}
      summary={transcript.summary}
      nextSteps={transcript.nextSteps}
      autoPlay={false}
      loadClip={(moment, signal) => audio.load(call.recordingUrl, moment.at, { signal })}
      onNextStepChange={(step, done) =>
        fetch(`/api/steps/${step.id}`, { method: "PATCH", body: JSON.stringify({ done }) })
      }
    />
  );
}
```

With no props it renders a 34 minute Ramp evaluation on Zoom that tours its moments until someone interacts. Set `autoPlay={false}` in a product so the demo tour does not run.

## API reference

### CallInsights

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `call` | `CallDetails` | Ramp evaluation on Zoom | `{ title, company, logo?, platform?, platformMark?, date, duration }` (seconds). |
| `speakers` | `CallSpeaker[]` | four sample speakers | `{ id, name, title?, avatar?, side, talk }`; talk is normalised to 100, your team first. |
| `moments` | `CallMoment[]` | five sample moments | `{ id, type, at, speakerId, quote, clip }`; type is `pricing`, `competitor` or `objection`. |
| `summary` | `string` | sample summary | Streams in once in view; an empty string shows the empty state. |
| `summaryModel` | `string` | `"Claude Sonnet 5.5"` | Model credited next to the summary heading. |
| `nextSteps` | `CallNextStep[]` | three sample steps | `{ id, label, ownerId, due, done?, risk? }`; ownerId is a speaker id. |
| `risk` | `"low" \| "medium" \| "high"` | derived | Fixed deal risk; omitted, it follows the open risk steps. |
| `autoPlay` | `boolean` | `true` | Tours the moments while on screen until the first interaction; off with reduced motion. |
| `defaultMomentId` | `string` | first moment | Moment selected first. |
| `loadClip` | `(moment, signal) => Promise<void>` | simulated | Resolves when the clip can play; rejection shows Clip unavailable with Retry. |
| `onMomentChange` | `(moment) => void` | – | Called when a moment is selected. |
| `onNextStepChange` | `(step, done) => void` | – | Called when a next step is checked or unchecked; persist it here. |
| `className` | `string` | – | Class on the root wrapper. |

### deriveRisk

Exported rule the card uses when `risk` is omitted, so a list view can show the same chip: `deriveRisk(steps, done)` returns `"high"` with two or more open risk steps, `"medium"` with one, `"low"` with none.

Keyboard: Tab reaches the selected marker, play button, waveform, copy button and each checkbox. Arrow keys, Home and End move between markers and seek the waveform. Space or Enter plays, pauses, cancels loading, retries, or toggles a step.

## Notes for AI agents

- Use for a recorded call, demo or interview where the reader needs the gist and the moments that matter: sales call reviews, CRM deal pages, customer research recaps.
- Feed moments from your transcription or conversation intelligence pipeline; keep quotes under about 20 words so the well stays two lines.
- Wire `loadClip` to seek your audio player to `moment.at` and resolve when playback can start; abort on the signal.
- Pass `risk` when your own model scores deals; leave it unset to tie risk to the open next steps.
- The sample data uses the real `RampLogo` and `ZoomCameraLogo` marks from the shared `arsh-brand-icons` library (declared in `registryDependencies`). Pass your own `call.logo` / `call.platformMark` nodes to override them in production.
