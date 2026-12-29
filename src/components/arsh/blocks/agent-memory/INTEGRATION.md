# Agent memory

One card for what an assistant remembers about you: filter and search memories, edit or forget one in place, and turn saved memories and chat history on or off.

## When to use

- Settings for an assistant that remembers people across chats, where people need to see, filter, search, correct and delete what it knows.
- Showing the moment an assistant saves something from a chat, with a way to see where it was filed.
- Any small personal knowledge store grouped by kind, where each entry is a sentence with a source and an undoable delete.

## When not to use

- Use a knowledge-base block for documents and files an agent retrieves from, rather than short facts about the user.
- Use a context-window component to show what fills a single conversation's token budget, rather than what persists across chats.
- Use a chat block for the conversation itself; this card only receives what the chat noted.

## Installation

```bash
npx shadcn@latest add @arsh/agent-memory
```

Dependencies: `@radix-ui/react-switch`, `@radix-ui/react-tooltip`, `lucide-react`, `motion`, plus the `arsh-motion-tokens` registry item.

## Usage

```tsx
import { AgentMemory, type MemoryItem } from "@/components/arsh/blocks/agent-memory";

export function MemorySettings({ memories, userId }: { memories: MemoryItem[]; userId: string }) {
  return (
    <AgentMemory
      memories={memories}
      captured={null}
      classify={(text) =>
        fetch("/api/memory/classify", { method: "POST", body: text })
          .then((r) => r.json())
          .then((r) => r.group)
      }
      onChange={async (next, change) => {
        if (change.type === "forget") await deleteMemory(userId, change.memory.id);
        else await saveMemory(userId, change.memory); // throw to show the error in place
      }}
      onToggle={(setting, on) => updatePreference(userId, setting, on)}
    />
  );
}

// Offer what the assistant noted in the current chat as a "Memory updated" pill.
<AgentMemory
  captured={[
    {
      note: "Prefers pnpm",
      memory: {
        id: "m-pnpm",
        group: "preferences",
        text: "Prefers pnpm over npm in install commands",
        source: { kind: "chat", date: "2026-10-20" },
      },
    },
  ]}
/>;
```

With no props it shows a sample set.

## API reference

### AgentMemory

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `memories` | `MemoryItem[]` | sample set | Saved memories: `{ id, text, group, source, person? }`. `text` is one sentence without a closing period; `group` is `"about"`, `"preferences"`, `"projects"` or `"people"`; `source` is `{ kind: "chat" \| "manual", date (ISO), href? }`; `person` is `{ name, src? }` and shows a small portrait. Newest first within a group. Passing a new array replaces what the card shows. |
| `captured` | `CapturedMemory[] \| null` | sample pill | Memories just noted in the current chat: `{ note, memory }`. The first unfiled one shows as a Memory updated pill; pressing it files the memory into its group, then the pill reads Saved to the group and folds away. Pass `null` or `[]` to hide. |
| `onChange` | `(memories, change) => void \| Promise<void>` | – | Called after every change with the full new list and `{ type: "capture" \| "add", memory }`, `{ type: "edit", memory, previous }` or `{ type: "forget", memory }`. Reject from an add or edit to show the message in place. Forgets report only after the undo window closes. Without it, edits simulate a short save. |
| `onToggle` | `(setting, on) => void` | – | Called when either switch changes (`"savedMemories"` or `"chatHistory"`). |
| `settings` | `{ savedMemories?: boolean; chatHistory?: boolean }` | both on | Starting switch values. With saved memories off the list dims under a short note and the pill is hidden. |
| `classify` | `(text) => MemoryGroupId \| Promise<MemoryGroupId>` | keyword guess | Sorts a typed memory into a group. The default checks people first, then preferences, projects, finally about you. |
| `groups` | `MemoryGroup[]` | built-in groups | Groups in filter order, each `{ id, label, empty }`. |
| `capacity` | `number` | sample capacity | Characters of memory the assistant can hold. The meter shows the share in use, warns at 90%, and the add field refuses new memories when full. |
| `assistantName` | `string` | `"Claude"` | The assistant's name in the subtitle and notes. |
| `undoSeconds` | `number` | `5` | How long a forgotten memory can be restored. |
| `labels` | `Partial<AgentMemoryLabels>` | English labels | Override any visible string for localization. |
| `className` | `string` | – | Class on the outer wrapper. |

### MemoryItem

`{ id: string; text: string; group: MemoryGroupId; source: { kind: "chat" | "manual"; date: string; href?: string }; person?: { name: string; src?: string } }`

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the two switches, the selected filter pill, the search button, the Memory updated pill, each memory's Edit and Forget buttons, and the add field. |
| Arrow left, Arrow right, Home, End | Move between the filter pills; only the selected pill is a tab stop. |
| Enter, Space | Toggle a switch, file the captured memory, start editing, forget, or restore with Undo. |
| Enter | In the edit field, saves; in the add field, sorts and adds. Shift+Enter adds a line break while editing. |
| Escape | Cancels an edit, or closes the search and clears it. |

## Accessibility

- Level two heading for the card; in the All view and search results each group has a level three heading with its count.
- Switches are labelled by their visible titles and described by the line beneath; the meter is a `meter` role with a text value such as "62% full". Filter pills are toggle buttons with `aria-pressed`.
- Status is never color alone: the pill reads Memory updated, then Saved to Preferences with a check; the meter warning pairs color with an icon; the add field shows Added to People with a check or an error with an icon; a paused list carries a note with an icon.
- Icon buttons name the memory they act on and show a tooltip. Row actions stay visible on touch screens.
- Focus follows each change: into the edit field, back to Edit after saving or cancelling, onto Undo after Forget, back to Forget after Undo, into the search field when it opens and back to the search button when it closes.
- A polite status region announces captures, adds, saves, forgets with their undo window, restores, switch changes and the number of search matches.

## Motion

- Filing a capture or adding a memory opens the row's slot on the smooth spring under a soft tint that fades; the pill crossfades to its Saved state and folds away.
- Filtering and row insert/remove animate height on a critically damped spring with a quick fade; the active pill background glides between pills.
- The search button widens into a field over the pills while the pills fade out.
- Rows crossfade between reading, editing and the undo bar; the undo ring drains linearly; the meter bar scales on the smooth spring.
- Reduced motion places heights and rows immediately and stops the shimmer and ring, keeping every state, focus move and announcement.

## Responsive & RTL

- The card is at most 640px wide and centered; the list scrolls inside a capped area that fades at an edge only while there is more to see.
- Below 440px of container width the card goes borderless full-bleed, the inset tightens, and the filter pills scroll sideways.
- Row actions and sources show on hover and focus with a mouse and stay visible on touch screens; their space is always reserved.
- The Memory updated pill truncates its note on narrow cards; the full text is in its accessible name.
- Fully logical RTL: the layout mirrors, Latin memory text keeps its reading order, and the meter label stays readable.

## Notes for AI agents

- Use it as the memory page of an assistant's settings or in a side panel next to a chat. Pass `captured={null}` when capture happens in your real chat.
- Write memories as one plain third-person sentence without a closing period, under 200 characters; the editor enforces it.
- Set `source.kind` to `"chat"` or `"manual"` with an ISO date; add `href` to link the source to the chat.
- For memories about a person, set group `"people"` and `person { name, src }` to show their portrait; without `src` a glossy orb stands in.
- `onChange` receives the whole list, so store it as is or act on `change.type`. Forget is final only after `undoSeconds`.
- Set `assistantName` for your own assistant. Do not invent capture claims for real products.
