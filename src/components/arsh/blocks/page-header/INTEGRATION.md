# Page Header

> A project page header with breadcrumbs, status, lead, and tabs for updates, issues, files, milestones, and activity.

- Type: Block
- Access: Pro
- Dependencies: `@radix-ui/react-dropdown-menu`, `@radix-ui/react-tabs`, `lucide-react`, `motion`
- Registry dependencies: `animated-counter`, `avatar`, `avatar-group`, `badge`, `button`, `progress`, `arsh-motion-tokens`

## When to use

- Use Page Header when you need a project page header with breadcrumbs, status, lead, and tabs for updates, issues, files, milestones, and activity.
- Compose it inside product surfaces that already use the Arsh UI foundation tokens and accent presets.

## When not to use

- Avoid Page Header when a simpler native control or plain text presentation meets the need without its interaction or motion model.
- Do not use it as a replacement for unrelated application logic or data fetching.

## Installation

```bash
npx shadcn@latest add @arsh/page-header
```

Ensure `@components/arsh/foundation.css` is imported once in your root layout.

## Usage

```tsx
import {
  PageHeader,
  type PageHeaderPersonMap,
  type PageHeaderUpdate,
} from "@/components/arsh/blocks/page-header";

const people: PageHeaderPersonMap = {
  emma: { name: "Emma Collins", src: "/avatars/emma.jpg" },
};

const updates: PageHeaderUpdate[] = [
  {
    id: "u1",
    author: "emma",
    date: "Sep 19",
    tone: "success",
    status: "On track",
    body: "Saved payment methods shipped to every iOS customer.",
  },
];

export function Example() {
  return (
    <PageHeader
      title="Checkout redesign"
      description="Rebuilding mobile checkout around saved payment methods and a single review step."
      crumbs={["Northline", "Projects", "Checkout redesign"]}
      statusLabel="On track"
      targetLabel="Target Oct 14"
      leadName="Emma Collins"
      url="https://northline.example/projects/checkout-redesign"
      people={people}
      updates={updates}
      authorId="emma"
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | optional | Project title shown in the header. |
| `description` | `string` | optional | Short summary under the title. |
| `crumbs` | `string[]` | optional | Breadcrumb trail labels. |
| `statusLabel` | `string` | optional | Status pill text, such as "On track". |
| `statusTone` | `"success" \| "neutral"` | `"success"` | Tone of the status pill. |
| `targetLabel` | `string` | optional | Target date label, such as "Target Oct 14". |
| `leadName` | `string` | optional | Name of the project lead. |
| `url` | `string` | optional | Link copied by the Copy link action. |
| `people` | `PageHeaderPersonMap` | optional | People referenced by updates and activity, keyed by id. |
| `sections` | `{ value: PageHeaderSection; label: string }[]` | optional | Tabs shown in the header (overview, issues, updates, files). |
| `issues` | `PageHeaderIssue[]` | optional | Issue rows (`id`, `title`, `owner`, `label`). |
| `updates` | `PageHeaderUpdate[]` | optional | Status updates (`id`, `author`, `date`, `tone`, `status`, `body`). |
| `files` | `PageHeaderFile[]` | optional | File rows (`name`, `kind`, `size`, `owner`, `date`, `icon`). |
| `milestones` | `PageHeaderMilestone[]` | optional | Milestones (`name`, `note`, `state`). |
| `activity` | `PageHeaderActivity[]` | optional | Activity feed rows (`who`, `text`, `time`). |
| `draftIssues` | `string[]` | optional | Titles cycled through for newly created issues. |
| `draftUpdates` | `string[]` | optional | Bodies cycled through for newly shared updates. |
| `doneAtStart` | `number` | `0` | Completed issues counted alongside the open ones. |
| `authorId` | `string` | first person | Person key assigned to new issues and updates. |
| `className` | `string` | optional | Additional Tailwind classes merged onto the root element. |

## Keyboard interactions

- Follows native HTML and ARIA keyboard behavior for its interactive elements; focus states use the shared focus token.
- Tab moves focus through interactive controls in document order and Enter or Space activates the focused control where applicable.

## Accessibility

- Uses semantic HTML and ARIA attributes where the interaction requires them.
- Respects the shared focus ring tokens and remains legible across light, dark, and all eight accent presets.

## Motion

- Uses Motion with shared `motionTokens` presets and honors `useReducedMotion()` so spatial movement is replaced with instant or faded state changes.

## Responsive & RTL

- Built with logical utilities and logical CSS properties, so spacing, alignment, and directional motion mirror automatically under `dir="rtl"`.
- Uses fluid widths and container-aware layout so the item composes cleanly inside desktop, tablet, and mobile containers.

## Notes for AI agents

- Import PageHeader from the item index and pass semantic props rather than overriding colors with raw Tailwind palette classes.
- This is a data-driven block: pass your own content through its props; no sample data is bundled.
- Pair with `data-accent` on an ancestor to theme accent-driven states, and keep demo fixtures in the host app rather than inside the registry item.
