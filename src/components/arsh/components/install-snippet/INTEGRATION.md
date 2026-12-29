# Install Snippet

A "get started in 30 seconds" card where framework tabs, three numbered steps and highlighted snippets take a developer from install to first event. Generate key wipes a fresh API key into the placeholder in place.

## When to use

- A quickstart that has to work for several frameworks without three pages of docs.
- Onboarding where creating an API key is part of getting started.
- Marketing pages for developer tools that want to show how little setup it takes.

## When not to use

- A single code sample with no steps: use code-block.
- Trying requests against a live API: use api-playground.
- Long setup guides with many branches: write docs pages and link to them.

## Installation

```bash
npx shadcn@latest add @arsh/install-snippet
```

Dependencies: `motion`, `lucide-react`, plus the `arsh-motion-tokens` registry item.

## Usage

```tsx
import { InstallSnippet } from "@/components/arsh/install-snippet";

export function Onboarding() {
  return (
    <InstallSnippet
      generateKey={async signal => {
        const res = await fetch("/api/keys", { method: "POST", signal });
        if (!res.ok) throw new Error("Could not create a key");
        return (await res.json()).key;
      }}
      onCopy={step => track("onboarding_copy", { step })}
    />
  );
}
```

With no props it shows the sample Lumen analytics SDK (Next.js, React, Vue, HTML) with a simulated key generator — nothing is sent, and the step says so.

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | `"Get started in 30 seconds"` | Card title. |
| `description` | `ReactNode` | `"Three steps to your first event."` | One line under the title. Pass null to hide. |
| `version` | `ReactNode` | `"v2.4.0"` | Muted label at the top end. Pass null to hide it. |
| `frameworks` | `InstallSnippetFramework[]` | Next.js, React, Vue, HTML samples | One entry per tab: id, label, install (`{ packages }` for package managers, or `{ file, code }` for a CDN tag), key (`{ file, code }`) and code (`{ file, code }`). Write `{{key}}` where the API key goes. The ids next, react, vue and html get their marks automatically. |
| `framework` | `string` | – | Controls the selected framework id. Pair with onFrameworkChange. |
| `defaultFramework` | `string` | first framework | Framework selected on mount when uncontrolled. |
| `onFrameworkChange` | `(id: string) => void` | – | Called when someone picks another framework tab. |
| `packageManager` | `"npm" \| "pnpm" \| "yarn" \| "bun"` | – | Controls the package manager used in step 1. |
| `defaultPackageManager` | `"npm" \| "pnpm" \| "yarn" \| "bun"` | `"npm"` | Package manager selected on mount when uncontrolled. |
| `onPackageManagerChange` | `(id: InstallSnippetPackageManager) => void` | – | Called when the package manager changes. Persist it to remember the reader's choice. |
| `apiKey` | `string` | – | Controlled key. When set, snippets show it and Generate key is hidden. |
| `keyPlaceholder` | `string` | `"YOUR_LUMEN_KEY"` | Shown, tinted, wherever `{{key}}` appears until a key exists. Copies as written. |
| `generateKey` | `(signal: AbortSignal) => Promise<string>` | – | Creates a real key. Resolve to wipe it into step 2; reject for the error state with Try again. Aborted on unmount or a new request. Leave out to simulate. |
| `onKeyGenerated` | `(key: string) => void` | – | Called with each new key. |
| `onCopy` | `(step: "install" \| "key" \| "code", value: string) => void` | – | Called after a copy with the exact clipboard text. |
| `className` | `string` | – | Extra class on the card. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves between framework tabs, package manager tabs, copy buttons and Generate key. |
| ArrowLeft / ArrowRight | Inside a tab list, moves to and selects the previous or next tab (RTL-mirrored). |
| Home / End | Inside a tab list, selects the first or last tab. |
| Enter / Space | Copies a snippet or generates a key. |

## Accessibility

- Framework and package manager tabs are real tablists with roving tabindex; the steps list is the framework tab panel.
- Steps are an ordered list with h4 titles; a finished step announces ", done" and swaps its icon for a check, so progress is never color alone.
- A polite live region announces framework changes, key generation, and that the default key is simulated. Copy buttons announce Copied on their own.
- Errors show an alert icon plus text, and the button changes to Try again.
- Marks are decorative (aria-hidden); every tab has a text label, and package manager tabs keep an aria-label when the narrow layout hides their names.

## Motion

- Tab highlights slide to the measured tab on a bounce-free spring (visualDuration .24).
- Snippets, file names and step descriptions crossfade: the old fades out in 100ms, the new fades in over 160ms with a 2px rise. Layers share one grid cell and every code block reserves the height of its longest snippet, so nothing moves.
- A new key eases the slot from placeholder width to key width (exact, in ch) while the key wipes in over 340ms, then its tint fades out.
- Reduced motion keeps every end state and drops the wipe, rise and slide.

## Responsive & RTL

- Fills its container up to 640px. Below 460px padding tightens and package manager tabs show marks only; below 380px framework tabs drop their marks and keep their names, and the version label hides.
- Code scrolls horizontally inside its block, never the page; code stays LTR with bidi-isolated labels in RTL layouts.
- Dark mode lightens the accent fill (oklch lift to L 0.63) with a white label.

## Notes for AI agents

- Use for SDK, API or CLI onboarding: the first screen after sign-up, a docs quickstart, or an empty dashboard waiting for its first event.
- Wire generateKey to your key endpoint and pass apiKey for readers who already have one. Keep snippets short (under ten lines) so the card stays scannable.
- Replace the sample frameworks with your own; any id other than next, react, vue or html shows a text-only tab.
- Do not use it to display existing secret keys in full; mask them in an API keys page instead.
