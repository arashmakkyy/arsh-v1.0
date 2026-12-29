# AI Setup Wizard

A three-step setup card for turning on an AI feature. Connect data sources and watch each one sync, pick the model, tone and guardrails, then ask a test question whose answer streams with numbered citations before you go live.

## When to use

- Turning on an AI answers feature for a support, sales or internal knowledge team.
- Onboarding admins to a copilot that needs data sources, a model choice and guardrails before it is enabled.
- A landing page or product tour section that shows the full setup in one short, looping clip.

## When not to use

- Configuring an agent's instructions, tools and files in depth: use agent-builder.
- Only choosing a model: use model-picker.
- A full conversation after setup: use ai-chat. The test step answers one question at a time.
- Monitoring a running agent: use agent-status.

## Installation

```bash
npx shadcn@latest add @arsh/ai-setup-wizard
```

## Usage

```tsx
import { AiSetupWizard } from "@/components/arsh/blocks/ai-setup-wizard";

export function TurnOnAnswers() {
  return (
    <AiSetupWizard
      featureName="Ask Acme"
      onConnect={async (source, report, signal) => {
        const job = await startSync(source.id, { signal });
        for await (const progress of job.progress()) report(progress);
      }}
      onAsk={(question, config, signal) => askAssistant(question, config, { signal })}
      onGoLive={(config) => saveAssistant({ ...config, enabled: true })}
    />
  );
}
```

With no handlers it plays the simulated Ask Northwind flow in a loop, which stops on the first interaction. Set `autoPlay={false}` to turn the loop off.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `featureName` | `string` | `"Ask Northwind"` | The AI feature being turned on, used in the title and confirmation. |
| `audience` | `string` | `"48 support agents"` | One muted line under the title. |
| `logo` | `ReactNode` | Northwind mark | Mark left of the title, drawn at 24px. Pass `null` to hide it. |
| `sources` | `WizardSource[]` | Notion, Google Drive, Confluence, Zendesk | Step 1 sources: `{ id, name, description?, count, unit, mark? }`. Four fit the card. |
| `models` | `WizardModel[]` | Claude Sonnet 5.5, GPT-6.1 Sol, Gemini 4 Argon | Three model cards: `{ id, name, shortName?, note?, mark? }`. |
| `tones` | `WizardOption[]` | Concise, Friendly, Formal | Tone options for the segmented control. |
| `guardrails` | `WizardGuardrail[]` | cite, hand off, redact | Up to three switches: `{ id, label, defaultOn? }`. |
| `suggestions` | `string[]` | three sample questions | Sample questions offered in step 3 before the first test. |
| `defaultModelId` | `string` | first model | The model selected at the start. |
| `defaultTone` | `string` | first tone | The tone selected at the start. |
| `onConnect` | `(source, report, signal) => Promise<void>` | simulated | Connects and syncs one source; call `report(0..1)` as items arrive. Reject with an Error to show its message with Retry. |
| `onAsk` | `(question, config, signal) => Promise<WizardAnswer>` | simulated | Answers with the unsaved config; return `{ text, citations }` with `[1]` markers in citation order. |
| `onGoLive` | `(config, signal) => Promise<void>` | simulated | Turns the feature on; reject to show the error with Try again. |
| `onStepChange` | `(step: number) => void` | – | Called with 0, 1, 2 for the steps and 3 for the live confirmation. |
| `onConfigChange` | `(config: WizardConfig) => void` | – | Called whenever a source finishes syncing or a setting changes. |
| `autoPlay` | `boolean` | true when no handlers | Plays the whole flow and loops, pausing off screen; first interaction stops it. Always off with reduced motion. |
| `labels` | `Partial<AiSetupWizardLabels>` | English defaults | Override any UI string. |
| `className` | `string` | – | Extra class on the card. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the stepper, row actions, settings, the composer and the footer buttons. |
| Arrow keys | Move between model cards and select the focused one (radio group). |
| Space | Toggles the focused guardrail switch. |
| Enter | Asks the typed question, or stops an answer that is streaming. |

## Accessibility

- The stepper is an ordered list of buttons; the current step has `aria-current="step"` and completed steps say so. Steps not reached yet are disabled.
- Model cards are a radiogroup with roving focus; each radio is labelled with the full model name and note.
- A polite status region announces step changes, finished syncs, answers and going live, and says when the sample is simulated.
- Status is never color alone: synced rows show a check and "Synced", errors show text with Retry, the header shows a Draft or Live label with its icon.
- Focus stays on the footer button across steps because the same button changes its label; Back keeps its space when hidden so nothing shifts.

## Motion

- Steps slide 32px horizontally with a bounce-free spring (visualDuration .24) and an opacity crossfade, inside a fixed-height viewport, so the card never changes size.
- Stepper bars fill with scaleX; row meta, footer meta and status labels swap with a short crossfade.
- Answers stream three to six words every 34ms and each chunk only fades in; citations fade in after the stream with a 40ms stagger.
- The confirmation draws its circle and check with pathLength. Reduced motion drops travel, drawing and streaming (answers appear whole) and turns off the self-playing demo.

## Responsive & RTL

- Fills its container up to 560px. Below 480px the card chrome drops away (borderless, full-bleed), padding drops to 16px, stepper labels shorten to one word and model names may wrap to two lines.
- Below 400px the footer meta hides and only Back and the primary button remain; citation source names hide and titles truncate.
- Holds up at 360px with no horizontal scroll; the step viewport keeps one height at every width.
- Fully logical RTL: layout mirrors, Latin sample text is bidi-isolated so counts and names keep their order.

## Notes for AI agents

- Use it as the first-run setup for an AI assistant, copilot or answer engine inside a SaaS product.
- Wire `onConnect` to your sync job and call `report` as it progresses; `onAsk` should call the real assistant with the config so the test reflects unsaved settings.
- Citation `sourceId`s must match `WizardSource` ids so the marks line up. Keep the answer under about 320 characters so it fits without scrolling.
- Marks are 20px square SVGs in rows and 14px in citations, and the header logo is 24px; mono marks should use currentColor so they follow the theme.
- Tabular figures are applied only to spans that hold nothing but a number (sync counts, percentages, citation numbers).
- Pass `autoPlay={false}` when embedding with real handlers if you also leave one of them out.
