# Settings Command

Workspace settings where a search field grows into a palette that flies you to any setting.

## When to use

- Workspace or account settings with several sections and many options.
- Admin consoles where support links people to a specific setting.
- Any settings page where people ask where something lives.

## When not to use

- A short, paged profile form with a few fields per section.
- App-wide navigation and actions, not just settings.
- A single form; a plain form with a submit button is clearer.

## Installation

```bash
npx shadcn@latest add @arsh/settings-command
```

Requires the Arsh foundation tokens in the host app and the `arsh-motion-tokens` registry dependency.

## Usage

```tsx
import { SettingsCommand } from "@/components/arsh/blocks/settings-command";
import { settingDefinitions, settingsSections } from "@/components/arsh/blocks/settings-command/data";

export function WorkspaceSettings({ saved }: { saved: Record<string, string | boolean> }) {
  return (
    <SettingsCommand
      sections={settingsSections}
      settings={settingDefinitions}
      defaultValues={saved}
      onSave={async (values, changed) => {
        await fetch("/api/workspace/settings", {
          method: "PATCH",
          body: JSON.stringify(Object.fromEntries(changed.map((id) => [id, values[id]]))),
        });
      }}
    />
  );
}
```

The block fills its parent; give the parent a height (for example `h-[900px]`).

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sections` | `SettingsSection[]` | `settingsSections` | Sections in page order: id, label, and icon. |
| `settings` | `SettingDefinition[]` | `settingDefinitions` | Every setting: id, section, label, description, kind (`switch`, `segmented`, `select`, `text`), icon, options, keywords, placeholder, prefix, and an optional `validate`. |
| `defaultValues` | `Record<string, string \| boolean>` | `savedSettings` | Saved values keyed by setting id. Edits are compared against these to count unsaved changes. |
| `suggested` | `string[]` | `suggestedSettingIds` | Setting ids listed in the palette before anything is typed. |
| `onSave` | `(values, changedIds) => Promise<void> \| void` | – | Persists the draft. Resolve to confirm; reject to keep the bar open with Retry. Without it the save is simulated. |
| `onValuesChange` | `(values) => void` | – | Called on every edit with the full draft. |
| `title` | `string` | `"Settings"` | Heading beside the search field. |
| `className` | `string` | – | Class on the root. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Command K / Control K / slash | Opens the settings search while focus is inside the block. |
| Arrow up / Arrow down | Moves through palette results; the input keeps focus and the active result is announced through `aria-activedescendant`. |
| Enter | Jumps to the active result and moves focus to its control. |
| Escape | Closes the palette and returns focus to the search field. |
| Tab | Moves through section nav, controls, and the Save and Discard buttons. |

## Accessibility

- The palette is a modal dialog with a combobox input and a listbox of options; the scrim closes it on press.
- Each row labels its control with the setting label and describes it with the hint and any validation error.
- Edited rows and sections carry a dot plus visually hidden "Edited" text, so state never relies on color.
- A polite status region announces jumps, saves, discards, and validation problems.
- Invalid fields block saving; Save jumps to the first invalid row the same way search does.

## Motion

- The search field grows into the palette on one spring; results are revealed by the growing edge.
- Picking a result scrolls the row into view and its wash breathes twice.
- The section nav highlight glides to whichever section is in view as you scroll.
- The unsaved changes bar rolls in as a pill, counts changes, and settles into "Settings saved".
- Reduced motion swaps flights for fades, scrolls instantly, and keeps a single soft pulse.

## Responsive & RTL

- Below 720px container width the section nav becomes a three-column row above the content and the heading hides on phones.
- Below 480px select, segmented, and text rows stack their control under the label; switches stay inline.
- The palette always fits the frame with a 12px margin and drops its hint row on phones.
- Layout uses logical properties throughout, so `dir="rtl"` mirrors nav, rows, palette, and save bar; Latin values stay bidi-isolated.

## Notes for AI agents

- Choose it when a product has more than about 15 settings and people search for them by name.
- Add keywords for the words people actually type, such as 2fa, sso, dark mode, or invoice.
- Keep the data file as the single schema: the palette, nav, and rows all read from it.
- Send only the changed ids to your API through `onSave` and reject on failure so the bar offers Retry.
- Do not import from the demo folder; sample data lives in `data.ts` and is safe to replace.
