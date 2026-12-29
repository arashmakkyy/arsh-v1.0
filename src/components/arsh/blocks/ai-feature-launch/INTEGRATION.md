# AI Feature Launch

An in-product launch card for an AI feature. A looping mini demo plays above a three-step tour (inline rewrite, thread summary, ask your workspace), with benefit rows, an admin-gated "Enable for my workspace" switch, and Try it now and Learn more actions.

## When to use

- Announcing a new AI feature inside the product, with a tour of what it does and a switch to turn it on for the workspace.
- Admin-gated rollouts where an admin enables AI for everyone and members can still try it.
- A what's new modal or popover that needs to look polished in a launch clip.

## When not to use

- Multi-step configuration with real inputs (models, data sources): use an AI setup wizard block.
- Ongoing activation tasks: use an onboarding checklist.
- A long changelog or release notes page: render the entries as a page instead.

## Installation

```bash
npx shadcn@latest add @arsh/ai-feature-launch
```

Installs the item source plus its registry dependencies (`arsh-brand-icons`, `arsh-motion-tokens`). The shared foundation tokens are installed once per host app and are never overwritten by this item.

## Usage

```tsx
import { AiFeatureLaunch } from "@/components/arsh/blocks/ai-feature-launch";

export function AiLaunch({ workspace, isAdmin }) {
  return (
    <AiFeatureLaunch
      workspaceName={workspace.name}
      memberCount={workspace.members}
      canManage={isAdmin}
      defaultEnabled={workspace.aiEnabled}
      onEnabledChange={async (enabled, signal) => {
        const res = await fetch("/api/workspace/ai", {
          method: "PATCH",
          body: JSON.stringify({ enabled }),
          signal,
        });
        if (!res.ok) throw new Error("Could not save");
      }}
      onTry={() => router.push("/editor?ai=1")}
      onLearnMore={() => window.open("/docs/ai", "_blank")}
    />
  );
}
```

Show it once when a member first opens the product after an AI feature ships, inline or inside a Dialog. To replace the tour, pass `steps`. Each `demo` can be a function of the loop time in ms, so pausing, looping, freezing between steps and reduced motion all work without timers.

## API reference

### AiFeatureLaunch

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `LaunchStep[]` | rewrite, summarize, ask | Tour steps. The card is always as tall as its tallest step. |
| `step` | `number` | – | Controlled step index. Pair with `onStepChange`. |
| `defaultStep` | `number` | `0` | Starting step when uncontrolled. |
| `onStepChange` | `(index: number) => void` | – | Called when the step changes from the dots, arrow keys or autoplay. |
| `autoPlay` | `boolean` | `true` | Advances after each preview loop. Stops for good on any interaction, waits while the pointer is over the card, off with reduced motion. |
| `stepDuration` | `number` | `6400` | Length of one preview loop in ms. The active dot fills over this time while autoplay runs. |
| `workspaceName` | `string` | `"Halcyon"` | Workspace named in the saved and simulated announcements. |
| `memberCount` | `number` | `48` | Members the setting applies to, used in the note and pending label. |
| `canManage` | `boolean` | `true` | When false the switch is disabled and the note says only admins can change it. |
| `enabled` | `boolean` | – | Controlled workspace setting. |
| `defaultEnabled` | `boolean` | `false` | Starting setting when uncontrolled. |
| `onEnabledChange` | `(enabled: boolean, signal: AbortSignal) => Promise<void> \| void` | – | Saves the setting. The switch shows the new value while it runs and the note shimmers; toggling again aborts and reverts; a rejection reverts and shows an error note. Omit to simulate a 0.9s save. |
| `onTry` | `(signal: AbortSignal) => Promise<void> \| void` | – | Primary action. The button shows a spinner while the promise runs. Simulated when omitted. |
| `onLearnMore` | `() => void` | – | Secondary action. Simulated when omitted. |
| `modelName` | `string` | `"Claude Sonnet 5.5"` | Model credited in the footer. |
| `modelMark` | `ReactNode` | Claude mark | 14px mark before the model name. |
| `enableLabel` | `string` | `"Enable for my workspace"` | Switch label. |
| `tryLabel` | `string` | `"Try it now"` | Primary action label. |
| `learnMoreLabel` | `string` | `"Learn more"` | Secondary action label. |
| `labels` | `Partial<AiFeatureLaunchLabels>` | – | Overrides for note and announcement strings (`{count}`, `{step}`, `{total}`, `{title}`, `{model}` placeholders). |
| `className` | `string` | – | Extra class on the root card. |

### LaunchStep

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` (required) | `string` | – | Stable key. |
| `title` (required) | `string` | – | Step title, sentence case, one line. |
| `description` (required) | `string` | – | One sentence under the title. |
| `benefits` (required) | `{ icon: LucideIcon; label: string }[]` | – | Up to three rows with a 16px icon. |
| `demo` | `ReactNode \| ((time: number) => ReactNode)` | – | Preview in the stage. A function gets the loop time in ms; return the start state at 0 and near the end so it repeats seamlessly. |
| `posterTime` | `number` | 60% of `stepDuration` | Loop time shown as a still frame with reduced motion. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the active tour dot, the workspace switch, Learn more and Try it now. |
| ArrowLeft / ArrowRight | On the dots, moves to the previous or next step and stops autoplay. |
| Home / End | On the dots, jumps to the first or last step. |
| Space | Toggles the workspace switch. Pressing it again while saving cancels the save. |
| Enter / Space | Activates a dot or an action button. |

## Accessibility

- The card is a labelled section whose name follows the current step title. Only the active step is exposed; hidden steps are aria-hidden and inert.
- The preview stage is decorative (aria-hidden): the title, description and benefits carry the same message as text.
- Dots are buttons named "Step 2 of 3: Catch up on any thread" with `aria-current="step"` and a roving tab stop.
- The switch is labelled by its visible label and described by the admin note. Saving, cancelled, saved, error and simulated results are announced in a polite live region.
- Status is never color alone: the saved note pairs a check with "On for all 48 members", the error note pairs an alert icon with text.
- Autoplay stops on the first interaction and waits while the pointer is over the card.

## Motion

- One shared loop clock drives the mini demo, the dot fill and autoplay, so they never drift. It pauses off screen and while the tab is hidden.
- Step changes are a single crossfade: the old step fades out in 100ms, the new one fades in over 160ms and rises 2px. All steps share one grid cell, so the card never changes height.
- Mini demos stream text in chunks of three words, each chunk only fading in; thinking labels shimmer for under a second.
- The active dot widens on a bounce-free spring (0.24s) and fills linearly with the loop.
- Reduced motion: no autoplay or loops, each step shows a still frame at `posterTime`, and feedback (notes, spinner) stays.

## Responsive & RTL

- Fills its container up to 540px. Below 440px (container query) the card chrome drops, the actions span the width and the model credit centers under them.
- The mini demo panel caps at 420px inside the stage and truncates long lines with an ellipsis, so it holds at 360px.
- Dots have 24px tall hit areas; the switch keeps a 32px touch height.
- Fully logical RTL: layout mirrors, Latin sample text stays bidi-isolated in correct order, and the switch thumb travels toward the inline end.

## Notes for AI agents

- Use it once, the first time a member opens the product after an AI feature ships; persist dismissal yourself (put it in a Dialog or a popover and close it from `onTry`).
- Swap the default steps for your own: write each demo as a pure function of time using the loop time argument rather than timers, so pause, loop and reduced motion work automatically.
- Wire `onEnabledChange` to a real settings endpoint and respect the AbortSignal; set `canManage` from the viewer's role.
- Keep three steps with three benefits each; the card is designed for 360 to 540px.
- With no handlers wired, every action is simulated and says so in the note, footer and live region.
