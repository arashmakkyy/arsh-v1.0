# Lead Scoring

A lead scoring card where inbound B2B leads are ranked by an AI fit score, each with a score ring and a one-line reason. Open a lead to see its signals and score breakdown, then push it to HubSpot or Salesforce.

## When to use

- A sales inbox or SDR queue that ranks new inbound leads by fit.
- Showing why a model scored a lead, with signals and a weighted breakdown.
- Handing a qualified lead to HubSpot or Salesforce from the same view.

## When not to use

- Large tables of hundreds of leads with filters and bulk edits; use a data table.
- Enriching columns of company data; use an enrich-column block.
- Tracking the health of existing customers; use an account-health block.

## Installation

```bash
npx shadcn@latest add @arsh/lead-scoring
```

Installs the block plus the `arsh-brand-icons` and `arsh-motion-tokens` registry dependencies. Requires the Arsh foundation tokens (`foundation.css`) in the host app.

## Usage

```tsx
import { LeadScoring, type Lead } from "@/components/arsh/blocks/lead-scoring";

export function InboundLeads({ leads }: { leads: Lead[] }) {
  return (
    <LeadScoring
      leads={leads}
      onPush={async (lead, crm, signal) => {
        const res = await fetch(`/api/crm/${crm}/leads`, {
          method: "POST",
          body: JSON.stringify({ id: lead.id }),
          signal,
        });
        if (!res.ok) throw new Error("Push failed");
      }}
    />
  );
}
```

Pass leads newest first, each with a weighted `breakdown`, so the ring and the bars always agree (or set `score` directly). Mark a lead `scoring` while your model works on it. With no props it plays a short intro once it scrolls into view: scores land, the list re-sorts by score, the top lead opens and is pushed to HubSpot. Every push in the demo is simulated.

## API reference

### LeadScoring

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `leads` | `Lead[]` | `leadScoringSamples` | Leads to show, newest first. |
| `title` | `string` | `"Inbound leads"` | Card title. |
| `description` | `ReactNode` | `"<n> new today"` | Line under the title. |
| `sort` | `"score" \| "newest"` | – | Controlled sort. Newest keeps the array order. |
| `defaultSort` | `"score" \| "newest"` | `"newest"` while auto playing, else `"score"` | Starting sort when uncontrolled. |
| `onSortChange` | `(sort: LeadSort) => void` | – | Called when the sort control changes. |
| `crms` | `LeadCrmId[]` | `["hubspot", "salesforce"]` | CRM destinations; the first is the default, one entry hides the picker. |
| `onPush` | `(lead: Lead, crm: LeadCrmId, signal: AbortSignal) => Promise<void>` | – | Creates the contact and deal. Resolve for done, reject for error with retry. The signal aborts on unmount. Without it pushes are simulated and announced as such. |
| `onRescore` | `() => void` | – | Shows a rescore button. Mark leads `scoring` while you rescore them. The sample demo rescores on its own. |
| `autoPlay` | `boolean` | `true` for sample data | Plays the intro once when the card scrolls into view. |
| `defaultExpandedId` | `string \| null` | `null` | Lead open on first render. |
| `className` | `string` | – | Class on the card. |

### Lead

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` (required) | `string` | – | Stable id, used as the React key and for push state. |
| `name` (required) | `string` | – | Person's name. |
| `title` (required) | `string` | – | Job title. Hidden in the row on narrow cards. |
| `company` (required) | `string` | – | Company name. |
| `mark` | `LeadCompanyMarkId \| ReactNode` | – | `"vercel"`, `"ramp"`, `"linear"`, `"notion"`, `"retool"`, `"figma"`, or your own 20px logo node. Falls back to a monogram. |
| `received` (required) | `string` | – | Arrival time, already formatted (`"6m ago"`). |
| `reason` (required) | `string` | – | The model's one-line reason for the score. |
| `signals` | `{ kind: LeadSignalKind; label: string }[]` | – | Chips in the open row. Kinds: pricing, team, hiring, email, demo, stack, docs, repo, security. |
| `breakdown` | `{ id: string; label: string; value: number; weight: number }[]` | – | Score factors, 0 to 100, with weights that add up to 1. The score is their weighted sum unless `score` is set. |
| `score` | `number` | – | 0 to 100. Overrides the breakdown sum. |
| `scoring` | `boolean` | – | Still being scored: the ring spins and the reason shimmers. |
| `pushedTo` | `LeadCrmId[]` | – | CRMs the lead already lives in. Shows Synced in the row. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Tab | Moves through the sort control, rescore, each lead row and the open row's controls. |
| Enter / Space | Opens or closes the focused lead. |
| ArrowDown / ArrowUp | Moves focus between lead rows. |
| Home / End | Jumps to the first or last lead row. |
| ArrowLeft / ArrowRight | Switches the CRM destination inside the open row. |

## Accessibility

- Each row is a button with `aria-expanded` and `aria-controls`; its label reads name, title, company, score, fit band and the reason.
- The score ring is decorative; the number and the fit band are in the row label and the breakdown list label.
- Status is never color alone: done and error states pair an icon with a short label.
- The CRM picker is a radio group with roving focus and named options.
- A polite live region announces pushes, errors and rescoring, and says when a push was simulated.

## Motion

- Re-sorting glides each row to its new place with a bounce-free spring (position only, text is never scaled).
- The ring arc and number share one motion value, so they count up together in about 640ms with tabular numerals.
- Opening a row springs the measured height with no bounce; breakdown bars grow with a 30ms stagger.
- Time, synced, reason and status swaps are crossfades in fixed slots, so nothing changes size.
- Reduced motion keeps every end state and drops travel, counting and the spinner.

## Responsive & RTL

- Fits 360px to 640px. Below 460px the job title leaves the row, details start at the card edge and the push button fills the row.
- Names, roles and reasons truncate with an ellipsis; scores and times keep fixed slots.
- Fully logical layout: in `dir="rtl"` the card mirrors cleanly and Latin copy stays bidi-isolated with correct order.

## Notes for AI agents

- Use for ranking inbound leads, trial signups or accounts by an AI fit score with a reason and a CRM handoff.
- Pass leads newest first; let the score come from a weighted breakdown so the bars and the ring always agree.
- Keep the reason to one short line of evidence (funding stage, team size, intent), not a paragraph.
- Wire `onPush` to your backend; never call a CRM from the client with secret keys.
