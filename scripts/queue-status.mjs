#!/usr/bin/env node
/**
 * Arsh UI Build Queue Tracker
 * Compares incoming/ and specs/ against built items in src/components/arsh/.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARSH = path.join(ROOT, "src/components/arsh");

function listDirs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
}

function listMd(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".md") && !e.name.startsWith("_"))
    .map((e) => e.name.replace(/\.md$/, ""))
    .sort();
}

const built = {
  components: new Set(listDirs(path.join(ARSH, "components"))),
  blocks: new Set(listDirs(path.join(ARSH, "blocks"))),
  screens: new Set(listDirs(path.join(ARSH, "screens"))),
};

const incoming = {
  components: listDirs(path.join(ROOT, "incoming/components")),
  blocks: listDirs(path.join(ROOT, "incoming/blocks")),
};

const specs = {
  components: listMd(path.join(ROOT, "specs/components")),
  blocks: listMd(path.join(ROOT, "specs/blocks")),
  screens: listMd(path.join(ROOT, "specs/screens")),
};

console.log("=== Arsh UI Registry Build Queue ===");
for (const tier of ["components", "blocks", "screens"]) {
  const inc = incoming[tier] || [];
  const sp = specs[tier] || [];
  const pendingInc = inc.filter((n) => !built[tier].has(n));
  const pendingSpec = sp.filter((n) => !built[tier].has(n));
  console.log(
    `\n[${tier.toUpperCase()}] built: ${built[tier].size} | incoming pending: ${pendingInc.length}/${inc.length} | specs pending: ${pendingSpec.length}/${sp.length}`,
  );
  if (pendingInc.length) console.log(`  Next incoming: ${pendingInc.slice(0, 8).join(", ")}`);
  if (pendingSpec.length) console.log(`  Next specs:    ${pendingSpec.slice(0, 8).join(", ")}`);
}
