# Import Wizard

A four-step CSV import in one card: drop a file and preview it, map columns
with a confidence for every automatic match, fix invalid cells inline while
the issue counts roll down, then import in batches and read the summary. The
steps share one card that springs to each step's height.

## When to use

- Bringing contacts or records in from CSV exports.
- Onboarding that needs a customer's existing data.
- Admin tools that bulk update records.

## When not to use

- Uploading files as attachments; use a file-upload block instead.
- Mapping only, without validation; use an import-mapper instead.
- Live syncs with other tools; use an integrations block instead.

## Installation

```bash
npx shadcn@latest add @arsh-pro/import-wizard
```

## Usage

```tsx
import { ImportWizard } from "@/components/arsh/blocks/import-wizard";

export function ImportContacts() {
  return (
    <ImportWizard
      batchSize={200}
      onImportBatch={(records) =>
        fetch("/api/contacts/bulk", {
          method: "POST",
          body: JSON.stringify(records),
        })
      }
      onComplete={({ created, updated }) =>
        toast(`${created + updated} contacts imported`)
      }
    />
  );
}
```

Describe your schema as `targets`; validators return a message and `fix`
returns a safe cleaned value, which powers the auto-fix button. Rows with
unresolved issues are skipped, not blocked, so people can import the good
rows now. Parsing handles quoted fields; for files over 5,000 rows parse on
the server or in a worker and feed the wizard in parts.

## API reference

### ImportWizard

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `targets` | `ImportTarget[]` | contact fields | Fields to map to, each with exact and synonym header names, a validator, an optional safe fix, and an optional value sniffer. |
| `existingEmails` | `Set<string>` | sample set | Emails that already exist; matching rows count as updates in the summary. |
| `onImportBatch` | `(records: ImportRecord[]) => void \| Promise<void>` | simulation | Imports one batch. |
| `onComplete` | `(result: { created: number; updated: number; skipped: number }) => void` | – | Called once every batch is done. |
| `batchSize` | `number` | `5` | Rows per batch. |
| `noun` | `[string, string]` | `["contact", "contacts"]` | Singular and plural names used in copy. |
| `className` | `string` | – | Extra class on the root. |

### ImportTarget

| Field | Type | Description |
| --- | --- | --- |
| `key` | `string` | Stable field key used in imported records. |
| `label` | `string` | Label in the mapping select and review table. |
| `required` | `boolean` | Required fields must be mapped before review. |
| `exact` | `string[]` | Header names matching with full confidence. |
| `synonyms` | `string[]` | Weaker header names, strongest first. |
| `validate` | `(value: string) => string \| null` | Error message for a bad value, else null. |
| `fix` | `(value: string) => string \| null` | Safe cleaned value when one exists, else null. |
| `sniff` | `(values: string[]) => number` | 0–100 score for how much values look like this field. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter or Space | Opens the file picker from the drop zone, or edits a review cell. |
| Enter | Saves a cell edit. |
| Escape | Cancels a cell edit or closes the mapping menu. |

## Accessibility

- The drop zone is a label for a real file input, so keyboard and screen
  reader users can choose a file.
- Each mapping select is named after its source column; confidence is
  written as a percentage, not only a bar.
- Invalid cells carry the error in their button label; issue counts update
  in a polite live region.
- Import progress is a progressbar with current and total values.

## Motion

- Steps slide and blur in the direction of travel while the card springs to
  the new height.
- Mapping resolves one column at a time and each confidence meter fills on
  the smooth spring.
- Auto fix applies one cell every 90ms so counts roll down in a cascade;
  fixed rows glow green and slide out of the issues view.
- Summary numbers count up once. Reduced motion shows final values at once.

## Responsive & RTL

- The stepper shows only the current label on phones.
- Mapping rows stack below 560px.
- The review table scrolls sideways inside its card.
- Layout uses logical properties throughout, so the wizard mirrors in RTL
  while Latin sample data stays left-to-right.

## Notes for AI agents

- Choose this for importing contacts, products, users or any tabular data
  from spreadsheets.
- Follow the declared prop types; do not invent props.
- Keep keyboard access, reduced-motion support, and both light and dark
  themes intact when adapting it.
- Validation is memoized and runs over rows times mapped columns; only rows
  in view animate and the preview shows five rows.
