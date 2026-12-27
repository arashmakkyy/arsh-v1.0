# Arsh UI Pre-Flight Mechanical Audit Checklist (v4 — Registry & MCP Ready)

Run `npm run audit -- src/components/arsh/<components|blocks|screens>/<name>` first, then verify every item below before shipping to the `arsh` MCP + CLI registry.

## 1. Automated Hard Gates (Must Pass with 0 Violations)

- **3-Tier Location & Manifest:** Item lives in `src/components/arsh/components/<name>/` (`kind: "component"`, `type: "registry:ui"`), `blocks/<name>/` (`kind: "block"`, `type: "registry:block"`), or `screens/<name>/` (`kind: "screen"`, `type: "registry:block"`), with a valid `registry-item.json`.
- **Dependency Sync & Foundation Rule:** Every external npm package imported in the item folder (excluding `react`/`react-dom`) is listed in `registry-item.json` `dependencies`. `registryDependencies` never includes `"arsh-foundation"`.
- **CSS File Cap:** Maximum 1 `.css` file inside the item folder (`tokens.css` only). All layout and styling use Tailwind CSS v4 utilities + standard raw semantic variables from `foundation.css`.
- **Line-Count Cap & Cohesion:** Every `.ts`/`.tsx` file is strictly `< 250` lines without micro-fragmentation (target ~50 to 65 cohesive files on full multi-view screens).
- **Path-Portable Motion Imports:** Zero imports climbing 3+ levels outside the item folder (`../../../../`). Single-folder items use `../../lib/motion-tokens`; multi-folder blocks/screens use a local `motion.ts` root bridge (`export * from "../../lib/motion-tokens";`).
- **Container-Fill Default:** Full-screen blocks and screens default to `h-full w-full min-h-0` with no baked-in showcase viewport cap (`h-[min(820px,88dvh)]`) or preview card frame on the component root.
- **Zero Demo Coupling & Generic API:** Zero imports from `demos/` or `sample`, zero hardcoded ISO dates (`"2026-..."`), and no demo-specific brand unions baked into public types.
- **Zero Brand Leakage:** Zero occurrences of `Arc`, `Arc's`, `Arc UI`, `uiarc`, `@uiarc`, `ArcProvider`, `.ac-`, or `--ac-` in code, comments, or docs (excluding geometric SVG/chart arcs).
- **100% Logical CSS / Native RTL:** Zero physical directional classes or CSS properties (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`, `border-l-`, `border-r-`).
- **Zero Dead `data-*` Attributes & Layout Sanity:** Every styling `data-*` attribute (e.g., `data-tone`) has an active Tailwind selector or class map; every `col-start-*`/`row-start-*` child has a `grid` or `inline-grid` parent.
- **MCP `INTEGRATION.md` Contract:** `INTEGRATION.md` exists inside the item folder with required headings (`## When to use`, `## When not to use`, `## Usage`, `## API reference`, `## Notes for AI agents`), and no stale root `INTEGRATION.md` exists.

## 2. Build & Interactive QA Cockpit Verification (`npm run dev`)

- `npm run typecheck` (`tsc --noEmit`) passes with zero errors under `strict`, `noUncheckedIndexedAccess`, and `verbatimModuleSyntax`.
- `npm run build:registry` generates `dist-registry/r/<name>.json` (or `r/pro/<name>.json`), `r/registry.json`, `r/catalog.json`, `llms.txt`, and `llms-small.txt` cleanly.
- `npm run build` (`vite build`) completes cleanly with zero errors.
- Dark mode switches cleanly via both `.dark` and `[data-theme="dark"]` (including inside Radix Portals), and all 8 `data-accent` presets work.
- `dir="rtl"` flips layout, scroll edge fades, directional icons, drawer slide directions, column resize/reorder math, and arrow-key roving focus cleanly.
- `prefers-reduced-motion: reduce` disables spatial travel across all animations.
- Derived counts, badges, and bulk actions match the active scoped/filtered dataset.
