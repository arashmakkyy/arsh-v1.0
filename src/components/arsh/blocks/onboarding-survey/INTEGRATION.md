# Onboarding Survey

A post-signup onboarding survey where each question gets its own step of large option cards, picked with keys 1 to 4 and Enter. A short personalization checklist then ticks off and lands on an editable "You're all set" summary.

## When to use

- Post-signup personalization: role, team size and first action before the first screen.
- Short in-product surveys where every answer changes what someone sees next.
- Re-onboarding when a workspace changes plan or adds a team.

## When not to use

- Long forms with free text or many fields; use a regular form or import wizard.
- Guided tours over the real interface; use an onboarding tour.
- A single choice inside a settings page; use radio cards.

## Installation

```bash
npx shadcn@latest add @arsh/onboarding-survey
```

## Usage

```tsx
import { OnboardingSurvey } from "@/components/arsh/blocks/onboarding-survey";

export function Welcome() {
  return (
    <OnboardingSurvey
      questions={questions}
      onAnswer={(id, value) => analytics.track("onboarding_answer", { id, value })}
      personalize={async (answers, signal) => {
        await fetch("/api/workspace/personalize", { method: "POST", body: JSON.stringify(answers), signal });
      }}
      onComplete={() => router.push("/inbox")}
    />
  );
}
```

Drop it in right after sign-up and pass your own `questions` (two to four options each, with 16px icons or mono brand marks). Store picks from `onAnswer` as they happen. Put your real setup work in `personalize(answers, signal)`: the last checklist item waits for it, and if it rejects, the card shows the error with Try again. Route on with `onComplete(answers)`. `setupSteps` sets the checklist labels to match the answers. With no props it plays a sample run that stops on the first click or key press.

## API reference

### OnboardingSurvey

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `questions` | `OnboardingSurveyQuestion[]` | `onboardingSurveySampleQuestions` | One question per step: { id, title, description?, label?, options: { value, label, description?, icon? }[] }. Two to four options read best; label names the summary row. |
| `defaultAnswers` | `Record<string, string>` | – | Answers to start from, keyed by question id. Start over resets to these. |
| `setupSteps` | `string[] \| (answers) => string[]` | – | Checklist labels for the personalization step. Defaults to steps derived from the sample answers, or three generic steps for custom questions. |
| `personalize` | `(answers, signal: AbortSignal) => Promise<void>` | – | Your real setup work, started when the last question is answered. The last checklist item waits for it; a rejection shows its message with Try again. The signal aborts when the person goes back or the card unmounts. |
| `onAnswer` | `(questionId, value: string \| undefined, answers) => void` | – | Fires on every pick. value is undefined when a question is skipped. |
| `onComplete` | `(answers) => void \| Promise<void>` | – | Runs when the finish button is pressed; the button shows a spinner while a returned promise is pending. Without it the finish is simulated. |
| `autoPlay` | `boolean` | `true for the sample questions` | Plays a sample run (number key, then Enter) and loops. Stops for good on the first pointer or key press, pauses off screen and never runs with reduced motion. |
| `doneTitle` | `string` | `"You're all set"` | Title of the final step. |
| `doneDescription` | `string` | `"Your workspace is ready. Change any answer below."` | Line under the final title. |
| `finishLabel` | `string` | `"Open workspace"` | Label of the finish button. |
| `aria-label` | `string` | `"Onboarding survey"` | Accessible name of the card. |
| `className` | `string` | – | Extra class on the card. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| 1 to 9 | Pick the matching option on the current question. |
| Enter | Continue once an option is picked. |
| Arrow keys | Move between options in the radio group and pick as you go. |
| Tab | Move through the selected option, Skip, Back and the main action. |
| Space | Pick the focused option or press the focused button. |

## Accessibility

- Each question is a radiogroup labelled by its title; options are radios with aria-checked and aria-keyshortcuts, and one roving tab stop.
- The progress bar is a progressbar with a percentage value.
- A polite live region announces picks, the next question, setup progress and the result, including "Simulated, nothing was saved" in the demo.
- When a step changes, focus moves to the new step's selected or first option so keyboard flow never drops to the page.
- Checklist rows pair every state with an icon and text: a spinner, a check with a hidden Done label, or an alert with Failed.
- Hidden controls (Back on the first question, Skip after the last) keep their space but leave the tab order and accessibility tree.

## Motion

- Steps crossfade: the old step fades out in 100ms while the new one fades in over 160ms with a 2px rise.
- The stage springs to the incoming step's measured height with no bounce, so the footer glides instead of jumping.
- The progress fill scales from the inline start with a bounce-free spring; option checks and checklist icons swap with a short scale and fade.
- Number keys and Enter press their key caps and the main button for 150ms, so pointer and keyboard both get instant feedback.
- Reduced motion keeps the crossfades and end states, drops the rise, the height spring and the sample loop.

## Responsive & RTL

- Up to 600px wide. Above 440px the options sit in a 2 by 2 grid of cards; below, each option becomes one compact row with icon, label, description and key.
- Labels and descriptions truncate with an ellipsis instead of wrapping, so every option keeps one height.
- Holds at 360px with 16px padding and no horizontal scroll; touch targets stay at least 40px tall.
- Fully logical RTL: layout mirrors, Latin labels stay bidi-isolated, and chevrons flip.

## Notes for AI agents

- Use right after sign-up to collect two to four answers that change the first screen. Keep each question to four options so keys 1 to 4 and the 2 by 2 grid hold.
- Pass personalize for the real work (create views, seed templates, invite flow) and keep setupSteps labels specific to the answers.
- Store answers from onAnswer as they come so a skipped or abandoned survey still informs the workspace.
- Option icons are 16px; lucide icons at strokeWidth 1.6 and mono brand marks in currentColor match the sample.
