# Arsh UI Registry — Agent Rules (`arsh-registry`)

You are working inside the canonical **Arsh UI (`arsh`)** commercial registry. Every item produced here is a paid `@arsh` product distributed via **MCP server + token-gated `shadcn` CLI registry** (`@arsh`) and consumed by other AI coding agents.

Always load and follow `.opencode/skills/arsh-component-builder/SKILL.md` before creating, porting, or refactoring any item.

## Folder Map

- `specs/components/<name>.md` — Original specifications for atomic UI components.
- `specs/blocks/<name>.md` — Original specifications for composed UI blocks.
- `specs/screens/<name>.md` — Original specifications for full application screens.
- `incoming/` — Staging folder for MIT-licensed open-source reference components to refactor into Tailwind v4 + RTL + Arsh tokens (retain required third-party MIT attribution in `THIRD_PARTY_LICENSES.md`).
- `src/components/arsh/foundation.css` — Shared OKLCH foundation tokens (do not duplicate or modify per item).
- `src/components/arsh/lib/motion-tokens.ts` — Shared motion presets (`motionTokens`, `pickTransition`).
- `src/components/arsh/lib/brand-icons/` — Shared REAL brand logos (AI models/providers/app tools), coordinator-owned. Items import from `../../lib/brand-icons` (blocks/screens via a root `brand-icons.ts` bridge) and list `"arsh-brand-icons"` in `registryDependencies`.
- `src/components/arsh/components/<name>/` — Production UI components (`kind: "component"`, `type: "registry:ui"`).
- `src/components/arsh/blocks/<name>/` — Production UI blocks (`kind: "block"`, `type: "registry:block"`).
- `src/components/arsh/screens/<name>/` — Production full screens (`kind: "screen"`, `type: "registry:block"`).
- `src/demos/<name>/` — Demo fixtures & preview wrappers registered in `src/demos/registry.ts` (never imported from `src/components/arsh/`).

## Non-Negotiable Rules

1. **All-Paid Single Registry (`tier: "pro"`):** All items in `arsh` publish under the token-gated `@arsh` registry (foundation & motion-tokens remain public bootstrap items).
2. **Path-Portable Motion Imports:** Single-folder components import `../../lib/motion-tokens`. Multi-folder blocks/screens place a 1-line `motion.ts` bridge at the item root (`export * from "../../lib/motion-tokens";`) and import locally—never climb 3+ levels (`../../../../`).
3. **Container-Fill Default:** Screens and layout blocks fill their parent (`h-full w-full min-h-0`). Never bake `h-[min(820px,88dvh)]` or showcase card frames into the component root.
4. **Required Package Files:** Every item folder must include `registry-item.json` (with exact synced npm `dependencies` and NEVER listing `arsh-foundation` in `registryDependencies`) and an MCP-ready `INTEGRATION.md`.
5. **100% Logical RTL & Clean Naming:** Zero physical CSS/Tailwind (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`) and clean `arsh` naming across code, tokens, and docs.

## Required Verification Commands Before Finishing

```bash
npm run audit -- src/components/arsh/<components|blocks|screens>/<name>
npm run typecheck
npm run build:registry
npm run build
```

6. **Real Brand Logos Only:** Whenever the reference shows a tool/model/app logo (Slack, Gmail, Claude, …), use the real mark from `lib/brand-icons` — never a geometric approximation, generic spark/hash, or hand-drawn substitute. If the logo is missing from the library, flag it to the coordinator instead of approximating; the coordinator adds it from Lobe Icons / Devicon (MIT) or Simple Icons (CC0) with attribution in `THIRD_PARTY_LICENSES.md`. Fictional sample brands in the reference (invented workspace names) keep a clean geometric mark.
