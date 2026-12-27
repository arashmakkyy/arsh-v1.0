---
name: arsh-component-builder
description: Build production-grade, MCP-ready, source-owned React 19 + TypeScript + Tailwind v4 UI components, blocks, and screens for Arsh UI (arsh) inside the arsh-registry workspace with 3-tier taxonomy (components, blocks, screens), shared OKLCH foundation and motion tokens, native RTL/LTR support, registry-item.json manifests, and automated mechanical audit gates. Use whenever the user asks to create, port, refactor, audit, or package a component, block, or screen for Arsh UI (arsh), or wants DeepSeek or any coding agent to produce Opus-grade commercial UI items.
---

# Arsh Component Builder

Build source-owned, motion-forward React 19 + TypeScript packages for **Arsh UI (`arsh`)** that match a specification with zero visual drift, stay lean and AI-composable, and pass automated mechanical audit gates before shipping to the `arsh` MCP + CLI registry.

## Arsh Business & Distribution Context (MCP-First Registry)

**Arsh UI (`arsh`)** is a commercial, source-owned UI library distributed through an **MCP server + `shadcn` CLI registry** (`@arsh` for free items, `@arsh-pro` for Pro items). Your primary consumer is **another AI coding agent** (Cursor, Claude Code, OpenCode, Windsurf, Codex) discovering items via `search_components` / `list_components`, reading `INTEGRATION.md` via `get_component`, and installing files via `npx shadcn@latest add @arsh/<name>` into an arbitrary Next.js, Vite, Remix, or Astro app.

Every item must optimize for 1-shot AI integration:
- **Zero broken paths** regardless of host folder structure (`components/arsh/`, `src/components/arsh/`, or monorepo packages).
- **Zero showcase chrome** baked into component roots so items compose cleanly inside real layouts.
- **Zero brand leakage** in code, comments, types, or docs streamed to customer contexts.
- **Lean, cohesive file trees and deterministic `INTEGRATION.md` + `registry-item.json` payloads**.

## Workspace Layout (`arsh-registry/`)

All production source lives under `src/components/arsh/` (the exact tree mirrored to `@components/arsh/` in customer projects):

```text
src/components/arsh/
├── foundation.css               # Shared OKLCH tokens (installed once per host app)
├── lib/motion-tokens.ts         # Shared motion presets (dependency of animated items)
├── components/<name>/           # kind: "component" | shadcn type: "registry:ui"
├── blocks/<name>/               # kind: "block"     | shadcn type: "registry:block"
└── screens/<name>/              # kind: "screen"    | shadcn type: "registry:block"
```

Demos and preview fixtures live strictly in `src/demos/<name>/` and are registered only in `src/demos/registry.ts` (never imported from `src/components/arsh/`).

## Bundled Resources

- `assets/foundation.css` - Complete Arsh UI OKLCH foundation using standard raw semantic variables (`--background`, `--surface`, `--foreground`, `--border`, `--accent`, `--control-*`, `--series-*`, `--tone-*`, `--arsh-gradient-*`, `--radius-*`, `--space-*`, `--text-*`, `--ease-spring`), dual dark mode (`.dark` + `[data-theme="dark"]`), 8 accent presets, and zero global resets.
- `assets/motion-tokens.ts` - Shared calm-motion tokens (`duration`, `ease`, `spring` including `snappy`, `responsive`, `smooth`, `gentle`, `morph` stagger/blur presets, `reduced`, and `pickTransition`).
- `references/checklist.md` - Mechanical pre-flight audit checklist for MCP, CLI, RTL, dark mode, and interactive QA.
- `references/registry-item.schema.json` - Canonical `registry-item.json` template required inside every item folder.
- `scripts/audit-arsh.js` - Zero-dependency Node.js verifier enforcing all hard gates (including dependency sync and MCP docs contract).

## Workflow (Mandatory 3-Phase Execution)

Execute all three phases in order. Never skip Phase 1 or Phase 3, especially on multi-view screens (20+ files).

### Phase 1: Architecture Lock (Plan Before Writing Code)

Before creating or refactoring files, lock this contract in your plan:

1. **Classify Tier & Folder:** Decide whether the item belongs in `components/<name>/` (`kind: "component"`, `type: "registry:ui"`), `blocks/<name>/` (`kind: "block"`, `type: "registry:block"`), or `screens/<name>/` (`kind: "screen"`, `type: "registry:block"`), and whether `tier` is `"free"` or `"pro"`.
2. **Zero Brand Leakage:** Replace every mention of `"Arc"`, `"Arc's"`, `"Arc UI"`, `"uiarc"`, `"@uiarc"`, `ArcProvider`, `.ac-*`, or `--ac-*` in code, comments, types, and docs with `arsh`, `Arsh UI`, `@arsh`, `ArshProvider`, `.arsh-*`, or `--arsh-*` (keep lowercase `"arc"` only for geometric SVG/chart arcs). Delete any stale project-root `INTEGRATION.md`.
3. **Cohesive, Token-Efficient File Budget:** Keep every `.ts`/`.tsx` file strictly under **250 lines** and allow **at most 1 CSS file** (`tokens.css`, scoped to `.arsh-<name>` only when component-local derived tokens are needed). Avoid micro-fragmentation; keep full multi-view screens around **50 to 65 cohesive files**.
4. **Mandatory Stack:** Use **Tailwind CSS v4** utilities + semantic variables from `foundation.css`, **`motion` (`motion/react`)** with `motion-tokens.ts`, **`lucide-react`**, and **Radix UI** primitives (`@radix-ui/react-tooltip`, `@radix-ui/react-popover`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-dialog`) for overlays, drawers, and tooltips. Never hand-roll tooltips, popovers, dialogs, or parallel CSS files.
5. **Demo Isolation:** Keep all preview fixtures, mock APIs, showcase framing, and sample media strictly in `src/demos/<name>/`. Never default a date prop (such as `today`) to a hardcoded demo date.

### Phase 2: Incremental Checkpoint Build on the Arsh Foundation

For small components, build directly in one clean pass. For **large blocks or multi-view screens (20+ files)**, execute in **verified incremental checkpoints**:

- **Checkpoint A (Primitives & Shell):** Build or migrate primitives and shell to Tailwind v4 + Radix + Motion, run `npx tsc --noEmit`, and verify visual parity.
- **Checkpoint B (Views, RTL, i18n & State Scope):** Complete all views, logical RTL interactions, `labels.ts`, and state-scope invariants, then run `npx tsc --noEmit` and check light/dark/RTL/accent rendering in `npm run dev`.
- **Checkpoint C (Manifest, MCP Docs & Audit):** Write `registry-item.json` and `INTEGRATION.md` inside the item folder, register a demo in `src/demos/registry.ts`, and run Phase 3.

Follow these non-negotiable engineering rules throughout Phase 2:

- **Path-Portable Motion Imports (No Deep `../../../../` Climbs):**
  - Single-folder components (`components/<name>/Button.tsx`) import directly via `../../lib/motion-tokens`.
  - Multi-folder blocks or screens (`blocks/<name>/`, `screens/<name>/`) place a 1-line bridge file `motion.ts` at the item root (`export * from "../../lib/motion-tokens";`) and import from that local `motion.ts` everywhere inside the item. Never climb 3+ levels outside the item folder (`../../../../`).
- **Consume Shared Foundation Tokens (Zero Dead `data-*` Attributes):** Read colors, surfaces, borders, controls, tones, chart series, radii, spacing, typography, shadows, and timings from `foundation.css`. Never hardcode raw hex/rgb/oklch values in TSX. Whenever styling relies on `data-*` attributes (e.g., `data-tone`), ensure explicit Tailwind `data-[...]:` utilities or a token class map style every value so accents never turn monochrome.
- **Container-Fill Default (No Baked Showcase Chrome):** Screens and layout blocks default to filling their parent container (`h-full w-full min-h-0`) with no hardcoded viewport cap (`h-[min(820px,88dvh)]`), outer margin, or preview card border/radius locked onto the component root. Keep showcase framing in `src/demos/<name>/` or `src/App.tsx`.
- **AI-Composable Generic API & i18n:** Support uncontrolled and controlled props, optional chrome toggles (`hideHeader`, `headerSlot`, `className`), real native `File` instances on attachments, and centralized `DEFAULT_LABELS` overridable via `labels`. Never hardcode demo brand unions (like `BrandId = "stripe" | "spotify" | ...`) into public types—expose generic slots (`logo?: ReactNode` or `logoUrl?: string`) alongside deterministic geometric fallbacks. Never hardcode UI strings like `"of"`, `"Today"`, or `"Just now"`.
- **Concentric Radii & 0px Visual Fidelity:** Match exact spacing, hairline borders, concentric radii (`inner = outer - padding`), typography scale, and interactive states without simulating a full website shell.
- **Calm Motion + Reduced Motion:** Pair every animation with `useReducedMotion()` via `pickTransition()`. Swap spatial movement for crisp fades or instant swaps under reduced motion.
- **Native RTL/LTR (100% Logical Properties):** Use only logical utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `border-s-`). Never use `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`, `margin-left`, or `padding-right`. Make scroll edge fades, column resize/reorder math, drawer slides, and arrow-key roving focus respect `dir="rtl"`.
- **Dual Dark Mode & Portal Inheritance:** Support `.dark` and `[data-theme="dark"]` on any ancestor, plus all 8 `data-accent` presets. Mount one `Tooltip.Provider` at the item root and portal Radix overlays into a root layer container so dark mode and host overrides apply inside portals.
- **Framework Agnostic:** Render standard `<a>` and `<img>` (with optional slot/render overrides) so items work identically in Next.js App Router, Vite, Remix, and Astro.
- **State-Scope Invariant:** Keep derived counts, badges, empty states, and bulk actions scoped to the active filter/search/range (never mutate hidden out-of-scope rows).
- **Strict TypeScript & Cleanup:** Compile cleanly under `strict: true`, `noUncheckedIndexedAccess: true`, and `verbatimModuleSyntax: true` (`import type`). Clean up timers, `requestAnimationFrame`, `AbortController`, `ResizeObserver`, and WAAPI animations on unmount.
- **Required Package Files (`registry-item.json` + `INTEGRATION.md`):**
  - `registry-item.json` (matching `references/registry-item.schema.json`): lists exact `name`, `type`, `kind`, `tier`, `title`, `description`, `categories`, `tags`, `dependencies` (synced 1-to-1 with every npm import in the folder), `registryDependencies` (include `"arsh-motion-tokens"` when animated; **never** include `"arsh-foundation"`), `related`, and `entry`.
  - `INTEGRATION.md` (MCP `get_component` & `/markdown` payload): concise, deterministic Markdown with required headings: `## When to use`, `## When not to use`, `## Installation`, `## Usage`, `## API reference`, `## Keyboard interactions`, `## Accessibility`, `## Motion`, `## Responsive & RTL`, and `## Notes for AI agents`.

### Phase 3: Hard Mechanical Audit & Registry Build Gate

Before finishing, run the full verification pipeline:

```bash
npm run audit -- src/components/arsh/<components|blocks|screens>/<name>
npm run typecheck
npm run build:registry
npm run build
```

Fix every violation until all four commands exit with code `0`.

## Gotchas

- **Deep Relative Host Imports:** Never climb 3+ levels out of an item folder (`../../../../lib/motion-tokens`). Use `../../lib/motion-tokens` from the item root or a local `motion.ts` bridge.
- **Forgetting `registry-item.json` Dependencies:** Every external npm package imported in TSX/TS (excluding `react`/`react-dom`) must appear in `registry-item.json` `dependencies`; `audit-arsh.js` fails on mismatches.
- **Putting `arsh-foundation` in `registryDependencies`:** Never do this—installing an item must never overwrite a customer's customized `foundation.css`.
- **Showcase Chrome in Root:** Keep `h-[min(820px,88dvh)]` and preview card borders inside `src/demos/` or `src/App.tsx`, never inside the item's `classes.ts` or root component.
- **Dead `data-*` Attributes After CSS Removal:** Verify every `data-tone` or `data-state` attribute has an active Tailwind selector or class map.
