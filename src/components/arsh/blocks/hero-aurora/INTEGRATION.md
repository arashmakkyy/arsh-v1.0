# Aurora hero

A cinematic full screen hero where slow aurora light rises behind the headline and catches the rim of a glass product window, whose live triage list routes a new issue to its team as you watch.

## When to use

- A dark, premium first screen for a product whose value is visible in its main list view.
- Landing pages that want one live, explainable moment instead of a static screenshot.
- Issue trackers, support tools, and other workflow products where showing the app doing one smart thing is the pitch.

## When not to use

- Products without an app screen worth showing; use a simpler hero section.
- Pages that need a full guided tour of several steps; use a walkthrough hero.

## Installation

```bash
npx shadcn@latest add @arsh/hero-aurora
```

Installs the block plus the shared `arsh-motion-tokens` registry dependency. The Arsh foundation tokens and Inter/Geist fonts must already be present in the host app.

## Usage

```tsx
import { HeroAurora } from "@/components/arsh/blocks/hero-aurora";

export function Hero() {
  return (
    <HeroAurora
      title="Every issue finds its owner"
      description="Halyard groups duplicate reports and routes issues to the right team."
      onStart={async () => {
        const res = await fetch("/api/workspaces", { method: "POST" });
        if (!res.ok) throw new Error("Could not create the workspace");
      }}
      onRoute={(issue) => console.log("routed", issue.id)}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Every issue finds its owner"` | Headline. A string rises in word by word on load. |
| `description` | `ReactNode` | – | One supporting line under the headline. |
| `startLabel` | `string` | `"Start free"` | Primary action label. |
| `startDoneLabel` | `string` | `"Workspace ready"` | Label the primary action settles into, with a check, once `onStart` resolves. |
| `fileLabel` | `string` | `"File a test issue"` | Secondary action that files the next sample report into the product window. Shows the shortcut key beside the label. |
| `footnote` | `ReactNode` | `"Free for teams up to 10. No card needed."` | Quiet line under the actions. The confirmation replaces it in place after the primary action. |
| `product` | `string` | `"Halyard"` | Product name, used in the product window's accessible name. |
| `workspace` | `string` | `"Tidewater"` | Workspace name at the top of the product window's sidebar. |
| `teams` | `readonly HeroAuroraTeam[]` | sample teams | Teams that own code: `id`, `name`, identifier `key` such as `WEB`, and a `hue` for the team dot. Issues and reports reference a team by id. |
| `issues` | `readonly HeroAuroraIssue[]` | sample issues | Issues already routed, newest first: `id`, `title`, `team`, `assignee`, `age`, and two or three short `reasons`. New identifiers continue after the highest number each team already uses. |
| `reports` | `readonly HeroAuroraReport[]` | sample reports | Incoming reports (an issue without id and age). The first arrives shortly after the hero is first seen, the next each time the visitor files a test issue, cycling through the list. |
| `routedToday` | `number` | `37` | Starting value of the routed today counter. It rolls up by one for every routed report. |
| `routeDelay` | `number` | `1.8` | Seconds a new report spends being read before it is routed. Reduced motion shortens it to 0.6. |
| `shortcut` | `string \| null` | `"c"` | A single key that files a test issue while the hero is on screen and focus is not in a field. Pass `null` to turn it off. |
| `onStart` | `() => void \| Promise<void>` | – | Runs when the primary action is pressed. Resolve to show the done state; reject to return to idle with a retry message. Without it the preview simulates a short request. |
| `onRoute` | `(issue: HeroAuroraIssue) => void` | – | Called when a report is routed, with the issue it became. |
| `className` | `string` | – | Extra class on the section. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| C | Files a test issue while the hero is on screen and focus is not in a text field. Ignored with modifier keys or when held down. Change it with `shortcut`, or pass `null` to turn it off. |
| Tab | Moves through the two actions, then through the triage rows when the product window is wide enough to show the detail pane. |
| Enter / Space | Runs the focused action, or selects the focused triage row and shows its reasons in the detail pane. |

## Accessibility

- The section is labelled by its `h1`; the product window is a group named after the product, and the selected issue pane is a labelled section.
- Arrivals and routing are announced through a polite status region: the new report's title, then the team, identifier and assignee it was routed to.
- The secondary action exposes the shortcut with `aria-keyshortcuts`; the key hint itself is hidden from assistive tech.
- Triage rows are real buttons with `aria-pressed` only when the detail pane is visible; in narrow layouts they render as static rows so there is nothing to focus that does nothing.
- The simulated preview says so in the confirmation and the announcement when `onStart` is not passed.

## Motion

- The headline rises in word by word with a soft blur, followed by the description, the actions and the footnote.
- The aurora grows up from the horizon on load while the device frame tilts up into place from a slight 3D angle.
- Seven light beams sway on long, offset loops and the frame's rim light drifts slowly; both pause while the hero is off screen or the tab is hidden.
- A new report drops in at the top of the list, shows a shimmering Routing state and a reading skeleton, then its identifier, team and assignee swap in and the reasons stagger in line by line. The selection highlight glides between rows with a shared layout spring.
- Reduced motion removes the rise, the tilt and the beam sway, freezes the beams at their resting angles, and swaps list states with fades only.

## Responsive & RTL

- Fills exactly one screen with `100svh`; the product window is taller than its stage and runs off the bottom edge.
- The product window is a container: below 860px the detail pane and row selection drop away, below 620px the sidebar hides and rows lose their team and age columns.
- Gutters, the device frame height and the beam height shrink at smaller widths; below 360px the two actions stack full width.
- On very short screens the hero grows past one screen instead of clipping the headline.
- Layout uses logical properties throughout, so `dir="rtl"` mirrors the copy, sidebar, list columns and detail pane while Latin sample copy keeps its reading order.

## Notes for AI agents

- Replace the sample teams, issues and reports with your own domain objects; keep two or three short reasons per item so the detail pane stays readable.
- Wire `onStart` to your signup or workspace creation and throw on failure; the block handles busy, done and retry.
- The sample product, people and numbers are fictional, and the confirmation says the preview is simulated when `onStart` is not passed.
- The list is capped at nine rows so filing many test issues never grows the DOM.
