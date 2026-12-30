# Environment Variables — Integration

An environment variables and secrets manager: masked values, a Development /
Preview / Production toggle matrix (one row per value, so a key can differ per
environment), add-one and paste-.env import with duplicate/invalid warnings,
write-only sensitive values, a Compare view that diffs two environments by
six-character fingerprint, and a redeploy banner after changes.

## When to use

- A settings screen where developers manage configuration and secrets across
  development, preview, and production.
- Onboarding a project by pasting an existing .env file.
- Auditing drift between environments before a release.

## When not to use

- Use api-keys for access tokens your product issues to its users.
- Use a plain form for a handful of fixed settings.

## Usage

```tsx
import { EnvVariables } from "@/components/arsh/blocks/env-variables";

export function ProjectEnvironment({ project, variables }) {
  return (
    <EnvVariables
      project={project.slug}
      variables={variables}
      sampleDotenv=""
      onChange={(rows) => saveVariables(project.id, rows)}
      onRedeploy={(environments) => triggerRedeploy(project.id, environments)}
    />
  );
}
```

## API reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variables` | `EnvVariable[]` | sample rows | `{ id, key, value, environments, sensitive, updated, updatedBy }`. A key may repeat across rows as long as each environment is covered at most once. Sorted by key. |
| `project` | `string` | `"northwind-storefront"` | Project name under the heading. |
| `sampleDotenv` | `string` | sample text | Initial paste-area contents. Pass `""` for blank. |
| `title` | `string` | `"Environment variables"` | Heading text. |
| `labels` | `Partial<EnvVariablesLabels>` | English | UI string overrides (i18n). |
| `onChange` | `(variables: EnvVariable[]) => void` | – | Called after every add, import, edit, removal, scope toggle, or copy. |
| `onRedeploy` | `(environments: EnvName[]) => void \| Promise<void>` | simulated | Return a promise to keep the banner pending; rejection shows the failure state and keeps changes queued. |
| `className` | `string` | – | Class on the root section. |

## Notes for AI agents

- Masked values are not in the DOM until revealed; sensitive values are
  write-only and can only be replaced, never revealed.
- Search matches key names only, never values.
- The .env parser handles comments, blank lines, `export` prefixes, quotes,
  and inline comments; later duplicates win, earlier ones are skipped, and
  keys starting with a number are rejected.
- Container-query responsive: matrix from a 760px container, stacked rows with
  labelled environment pills below that. Logical RTL throughout; dark mode
  lifts the accent so primary actions stay legible.
