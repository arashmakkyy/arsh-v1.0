# Arsh UI Registry (`arsh-registry`)

Canonical local workbench for building, auditing, previewing, and packaging **Arsh UI (`arsh`)** components, blocks, and screens for MCP + `shadcn` CLI distribution.

## Quick Start

```bash
npm install
npm run dev
```

Open this folder directly in **OpenCode** (with DeepSeek or any model). OpenCode automatically picks up `AGENTS.md` and `.opencode/skills/arsh-component-builder/`.

## Commands

- `npm run dev` — Launch the QA Cockpit (Light/Dark, LTR/RTL, 8 `data-accent` presets, Desktop/Tablet/Mobile widths; append `?clean=1` to hide the QA bar).
- `npm run audit -- src/components/arsh/<tier>/<name>` — Run mechanical audit gates on one item.
- `npm run audit:all` — Audit every component, block, and screen in the registry.
- `npm run typecheck` — Strict TypeScript check (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`).
- `npm run build:registry` — Compile `dist-registry/` (`r/registry.json`, `r/catalog.json`, `r/{name}.json`, `r/pro/{name}.json`, `markdown/`, `llms.txt`, `llms-small.txt`) ready to deploy to the `arsh` server.
- `npm run build` — Full production Vite build.

Set `ARSH_BASE_URL=https://yourdomain.com` before `npm run build:registry` to override the default `https://arsh.dev` base URL.
