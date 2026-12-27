#!/usr/bin/env node
/**
 * Arsh UI Registry Compiler (All-Paid @arsh Model)
 * - Bootstrap items (arsh-foundation, arsh-motion-tokens, arsh-brand-icons) -> dist-registry/r/
 * - All product items (components, blocks, screens) -> dist-registry/r/pro/ (token-gated)
 * - Public metadata & MCP index (no source code) -> dist-registry/r/catalog.json, llms.txt, llms-small.txt
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARSH_ROOT = path.join(ROOT, "src/components/arsh");
const OUT_ROOT = path.join(ROOT, "dist-registry");
const BASE_URL = (process.env.ARSH_BASE_URL || "https://arsh.dev").replace(/\/$/, "");

const TIERS = [
  { folder: "components", kind: "component", defaultType: "registry:ui", urlSegment: "components" },
  { folder: "blocks", kind: "block", defaultType: "registry:block", urlSegment: "blocks" },
  { folder: "screens", kind: "screen", defaultType: "registry:block", urlSegment: "screens" },
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

function walkSourceFiles(dir, baseDir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkSourceFiles(full, baseDir));
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      results.push({
        rel: path.relative(baseDir, full).replace(/\\/g, "/"),
        full,
      });
    }
  }
  return results.sort((a, b) => a.rel.localeCompare(b.rel));
}

function resolveRegistryDep(dep) {
  if (dep.startsWith("http://") || dep.startsWith("https://")) return dep;
  if (dep === "arsh-motion-tokens" || dep === "arsh-foundation" || dep === "arsh-brand-icons") return `${BASE_URL}/r/${dep}.json`;
  const clean = dep.replace(/^@arsh(?:-pro)?\//, "");
  return `${BASE_URL}/r/pro/${clean}.json`;
}

if (fs.existsSync(OUT_ROOT)) {
  fs.rmSync(OUT_ROOT, { recursive: true, force: true });
}
ensureDir(path.join(OUT_ROOT, "r/pro"));
ensureDir(path.join(OUT_ROOT, "markdown"));

const foundationCss = fs.readFileSync(path.join(ARSH_ROOT, "foundation.css"), "utf8");
const motionTokensTs = fs.readFileSync(path.join(ARSH_ROOT, "lib/motion-tokens.ts"), "utf8");

const foundationItem = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "arsh-foundation",
  type: "registry:item",
  title: "Arsh Foundation",
  description:
    "Arsh UI OKLCH design tokens (colors, surfaces, controls, tones, chart series, radii, shadows, dual dark mode, and 8 accent presets). Install once per app.",
  categories: ["foundation"],
  dependencies: [],
  registryDependencies: [`${BASE_URL}/r/arsh-motion-tokens.json`],
  files: [
    {
      path: "components/arsh/foundation.css",
      type: "registry:component",
      target: "@components/arsh/foundation.css",
      content: foundationCss,
    },
  ],
  docs: `Import once in your root CSS or layout: import "@/components/arsh/foundation.css";`,
  meta: { tier: "bootstrap", kind: "foundation", docs: `${BASE_URL}/docs/ai` },
};

const motionItem = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "arsh-motion-tokens",
  type: "registry:item",
  title: "Arsh Motion Tokens",
  description: "Shared calm-motion springs, easings, morph values, and pickTransition helper for Arsh UI.",
  categories: ["foundation"],
  dependencies: ["motion"],
  registryDependencies: [],
  files: [
    {
      path: "components/arsh/lib/motion-tokens.ts",
      type: "registry:lib",
      target: "@components/arsh/lib/motion-tokens.ts",
      content: motionTokensTs,
    },
  ],
  docs: `${BASE_URL}/docs/motion`,
  meta: { tier: "bootstrap", kind: "foundation", docs: `${BASE_URL}/docs/ai` },
};

const brandIconsDir = path.join(ARSH_ROOT, "lib/brand-icons");
const brandIconFiles = fs
  .readdirSync(brandIconsDir)
  .filter((f) => /\.(ts|tsx)$/.test(f))
  .sort()
  .map((f) => ({
    path: `components/arsh/lib/brand-icons/${f}`,
    type: "registry:lib",
    target: `@components/arsh/lib/brand-icons/${f}`,
    content: fs.readFileSync(path.join(brandIconsDir, f), "utf8"),
  }));

const brandIconsItem = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "arsh-brand-icons",
  type: "registry:item",
  title: "Arsh Brand Icons",
  description:
    "Shared real brand logos (AI models, providers, and app tools) for Arsh UI items. Sourced from Lobe Icons and Devicon (MIT) and Simple Icons (CC0); trademarks belong to their owners.",
  categories: ["foundation"],
  dependencies: [],
  registryDependencies: [],
  files: brandIconFiles,
  docs: `${BASE_URL}/docs/brand-icons`,
  meta: { tier: "bootstrap", kind: "foundation", docs: `${BASE_URL}/docs/ai` },
};

writeJson(path.join(OUT_ROOT, "r/arsh-foundation.json"), foundationItem);
writeJson(path.join(OUT_ROOT, "r/arsh-brand-icons.json"), brandIconsItem);
writeJson(path.join(OUT_ROOT, "r/arsh-motion-tokens.json"), motionItem);

const catalogItems = [];
const llmsSections = { component: [], block: [], screen: [] };

for (const tierCfg of TIERS) {
  const tierDir = path.join(ARSH_ROOT, tierCfg.folder);
  if (!fs.existsSync(tierDir)) continue;

  for (const entry of fs.readdirSync(tierDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const itemDir = path.join(tierDir, entry.name);
    const manifestPath = path.join(itemDir, "registry-item.json");
    if (!fs.existsSync(manifestPath)) continue;

    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    const sourceFiles = walkSourceFiles(itemDir, itemDir);
    const docsPath = path.join(itemDir, "INTEGRATION.md");
    const docsMd = fs.existsSync(docsPath) ? fs.readFileSync(docsPath, "utf8") : "";

    const targetBase = `@components/arsh/${tierCfg.folder}/${manifest.name}`;
    const filesPayload = sourceFiles.map((f) => ({
      path: `components/arsh/${tierCfg.folder}/${manifest.name}/${f.rel}`,
      type: "registry:component",
      target: `${targetBase}/${f.rel}`,
      content: fs.readFileSync(f.full, "utf8"),
    }));

    const regDeps = (manifest.registryDependencies || []).map(resolveRegistryDep);
    const docsUrl = `${BASE_URL}/${tierCfg.urlSegment}/${manifest.name}`;
    const markdownUrl = `${BASE_URL}/${tierCfg.urlSegment}/${manifest.name}/markdown`;

    const registryItem = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: manifest.name,
      type: manifest.type || tierCfg.defaultType,
      title: manifest.title,
      description: manifest.description,
      categories: manifest.categories || [tierCfg.folder],
      dependencies: manifest.dependencies || [],
      registryDependencies: regDeps,
      files: filesPayload,
      docs: `Docs and live preview: ${docsUrl}`,
      meta: {
        tier: "pro",
        kind: manifest.kind || tierCfg.kind,
        tags: manifest.tags || [],
        builtFrom: manifest.builtFrom || [],
        related: manifest.related || [],
        docs: docsUrl,
        markdown: markdownUrl,
      },
    };

    writeJson(path.join(OUT_ROOT, `r/pro/${manifest.name}.json`), registryItem);

    if (docsMd) {
      const mdOut = path.join(OUT_ROOT, `markdown/${tierCfg.folder}/${manifest.name}.md`);
      ensureDir(path.dirname(mdOut));
      fs.writeFileSync(mdOut, docsMd, "utf8");
    }

    catalogItems.push({
      id: manifest.name,
      name: manifest.name,
      title: manifest.title,
      description: manifest.description,
      type: registryItem.type,
      kind: manifest.kind || tierCfg.kind,
      tier: "pro",
      categories: manifest.categories || [],
      tags: manifest.tags || [],
      builtFrom: manifest.builtFrom || [],
      dependencies: manifest.dependencies || [],
      registryDependencies: manifest.registryDependencies || [],
      related: manifest.related || [],
      docs: docsUrl,
      markdown: markdownUrl,
      registryUrl: `${BASE_URL}/r/pro/${manifest.name}.json`,
    });

    llmsSections[tierCfg.kind].push(`- [${manifest.title}](${markdownUrl}): ${manifest.description}`);
  }
}

writeJson(path.join(OUT_ROOT, "r/registry.json"), {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "arsh",
  homepage: BASE_URL,
  items: [foundationItem, motionItem],
});

writeJson(path.join(OUT_ROOT, "r/catalog.json"), {
  name: "arsh",
  homepage: BASE_URL,
  model: "all-paid",
  generatedAt: new Date().toISOString(),
  counts: {
    total: catalogItems.length,
    components: llmsSections.component.length,
    blocks: llmsSections.block.length,
    screens: llmsSections.screen.length,
  },
  items: catalogItems,
});

const llmsTxt = [
  "# Arsh UI",
  "",
  "> Arsh UI (arsh) is a commercial React 19 + Tailwind CSS v4 + Motion + Radix UI component, block, and screen library with native RTL/LTR support and dual dark mode, distributed via MCP and token-gated shadcn CLI.",
  "",
  "## Install",
  "",
  "```bash",
  `npx shadcn@latest add ${BASE_URL}/r/arsh-foundation.json`,
  "npx shadcn@latest add @arsh/<name>",
  "```",
  "",
  "## Components",
  "",
  ...(llmsSections.component.length ? llmsSections.component : ["- (none yet)"]),
  "",
  "## Blocks",
  "",
  ...(llmsSections.block.length ? llmsSections.block : ["- (none yet)"]),
  "",
  "## Screens",
  "",
  ...(llmsSections.screen.length ? llmsSections.screen : ["- (none yet)"]),
  "",
].join("\n");

const llmsSmall = [
  "# Arsh UI (Compact Index)",
  "",
  `Bootstrap: npx shadcn@latest add ${BASE_URL}/r/arsh-foundation.json`,
  "",
  ...catalogItems.map((i) => `- ${i.id} (${i.kind}): ${i.description}`),
  "",
].join("\n");

fs.writeFileSync(path.join(OUT_ROOT, "llms.txt"), llmsTxt, "utf8");
fs.writeFileSync(path.join(OUT_ROOT, "llms-small.txt"), llmsSmall, "utf8");

console.log(
  `Built Arsh all-paid registry -> dist-registry/ (${catalogItems.length} item(s): ${llmsSections.component.length} component, ${llmsSections.block.length} block, ${llmsSections.screen.length} screen).`,
);
