# API Keys

## When to use

- The developer settings page of an API product.
- Key management with scopes, environments, and a one-time secret reveal.
- Revoking keys where a stray click must not fire.

## When not to use

- Use webhooks for event endpoints and signing secrets.
- Use integrations for OAuth connections to other apps.
- Use roles-permissions for user access.

## Installation

```bash
npx shadcn@latest add @arsh-pro/api-keys
```

Installs the block plus the shared `arsh-motion-tokens` registry dependency. The Arsh foundation tokens must already be present in the host app.

## Usage

```tsx
import { ApiKeys } from "@/components/arsh/blocks/api-keys";

export default function DeveloperSettings() {
  return (
    <main>
      <ApiKeys
        onCreateKey={(key) => track("key_created", key.id)}
        onRevokeKey={(key) => revokeOnServer(key.id)}
      />
    </main>
  );
}
```

Create keys on your server and pass the one-time secret through `generateSecret`; never store it client side. Connect `onRevokeKey` to your revocation endpoint. The default sample keys are simulated.

## API reference

### ApiKeys

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `initialKeys` | `ApiKeyItem[]` | sample keys | Keys shown on first render. |
| `scopeOptions` | `ApiKeyScopeOption[]` | sample scopes | Scopes offered in the create form. |
| `labels` | `Partial<ApiKeysLabels>` | English defaults | Override any UI string for i18n. |
| `currentUser` | `string` | `"Sofia Ramirez"` | Creator stamped on new keys. |
| `todayLabel` | `string` | `"Sep 22, 2026"` | Date label stamped on new keys. |
| `generateSecret` | `(environment) => string` | simulated secret | Return the one-time secret for a new key. |
| `onCreateKey` | `(key: ApiKeyItem) => void` | — | Called after a key is generated. |
| `onRevokeKey` | `(key: ApiKeyItem) => void` | — | Called after hold-to-revoke confirms. |
| `className` | `string` | `""` | Extra classes on the root section. |

`ApiKeyItem` carries `id`, `name`, `environment` (`"live" | "test"`), `masked`, `scopes`, `lastUsedLabel`, `createdLabel`, `createdBy`, `lastRequestLabel`, `requests30d`, and optional `idle` / `revokeNote`.

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Escape | Closes the create key form and returns focus to its button. |
| Space / Enter (hold) | Holds the revoke confirmation for 1.2 seconds. |
| Tab | Moves through key rows, form fields, and actions in reading order. |

## Accessibility

- Each key opens a labelled `role="region"` detail panel; the row button exposes `aria-expanded`.
- Revoke uses hold to confirm, so it cannot fire from a stray click.
- Creation, copy, and revoke results are announced in a polite status region.
- Masked secrets carry a screen-reader "Key ending in …" suffix; idle keys announce "Idle".

## Motion

- The Create key button unfolds into its form, and new keys slide into the list.
- Detail panels expand with a calm spring; the hold fill tracks the press.
- Reduced motion replaces the unfold with an instant swap.

## Responsive & RTL

- Below 700px container width key rows hide scope pills and created dates (they move into the detail panel); below 540px detail facts go single column.
- The create form drops to one column below 560px of its own width.
- All spacing uses logical properties, so `dir="rtl"` mirrors rows, panels, and the hold fill.

## Notes for AI agents

- Use on the developer settings page of an API product.
- Create keys on your server and pass the one-time secret to the reveal step; never store it client side.
- Connect hold to revoke to your revocation endpoint.
- Replace the sample data via `initialKeys` / `scopeOptions`; do not edit the sample file in place for production data.
