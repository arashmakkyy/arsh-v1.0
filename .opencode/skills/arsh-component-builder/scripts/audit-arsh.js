#!/usr/bin/env node
/**
 * Arsh UI Mechanical Component Auditor (v4 — Registry & MCP Ready)
 * Usage:
 *   node scripts/audit-arsh.js <path-to-item-folder>
 *   node scripts/audit-arsh.js --all [path-to-src/components/arsh]
 */
import fs from "node:fs";
import path from "node:path";

const REQUIRED_DOC_HEADINGS = [
  "## When to use",
  "## When not to use",
  "## Usage",
  "## API reference",
  "## Notes for AI agents",
];

const BUILTIN_IMPORTS = new Set(["react", "react-dom", "react/jsx-runtime"]);

function extractNpmPackage(specifier) {
  if (!specifier || specifier.startsWith(".") || specifier.startsWith("/") || specifier.startsWith("@/") || specifier.startsWith("~/")) {
    return null;
  }
  if (specifier.startsWith("node:")) return null;
  if (specifier.startsWith("@")) {
    const parts = specifier.split("/");
    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : specifier;
  }
  return specifier.split("/")[0];
}

function auditItem(targetDir) {
  const resolvedTarget = path.resolve(targetDir);
  const violations = [];
  const warnings = [];
  const tsFiles = [];
  const cssFiles = [];
  const importedPackages = new Set();

  const parentFolder = path.basename(path.dirname(resolvedTarget));
  const expectedKind =
    parentFolder === "components"
      ? "component"
      : parentFolder === "blocks"
        ? "block"
        : parentFolder === "screens"
          ? "screen"
          : null;

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      const rel = path.relative(resolvedTarget, full);
      const text = fs.readFileSync(full, "utf8");
      const lines = text.split(/\r?\n/);

      if (/\.(ts|tsx)$/.test(entry.name)) {
        tsFiles.push({ rel, lines: lines.length });
        if (lines.length > 250) {
          violations.push(`[LINE_CAP] ${rel} has ${lines.length} lines (limit: 250)`);
        }

        lines.forEach((line, idx) => {
          if (/^\s*import\b/.test(line) && /(?:^|["'/\s])(demos?|sample)(?:["'/]|$)/i.test(line)) {
            violations.push(`[DEMO_LEAK] ${rel}:${idx + 1} imports demo/sample: ${line.trim()}`);
          }

          const fromMatch = line.match(/^\s*(?:import|export)\b.*?from\s+["']([^"']+)["']/);
          if (fromMatch) {
            const spec = fromMatch[1];
            const pkg = extractNpmPackage(spec);
            if (pkg && !BUILTIN_IMPORTS.has(pkg)) {
              importedPackages.add(pkg);
            }
            if (/^(?:\.\.\/){3,}/.test(spec)) {
              const resolvedImport = path.resolve(path.dirname(full), spec);
              if (!resolvedImport.startsWith(resolvedTarget + path.sep)) {
                violations.push(
                  `[DEEP_RELATIVE_IMPORT] ${rel}:${idx + 1} climbs 3+ levels outside item via "${spec}". Use "../../lib/motion-tokens" from item root or a local "motion.ts" bridge.`,
                );
              }
            }
          }

          if (/["']202\d-\d{2}-\d{2}["']/.test(line)) {
            violations.push(`[FROZEN_DATE] ${rel}:${idx + 1} has hardcoded date: ${line.trim()}`);
          }
          if (/\b(TODO|FIXME)\b/.test(line)) {
            violations.push(`[TODO] ${rel}:${idx + 1}: ${line.trim()}`);
          }
          if (/h-\[min\(\d+px,\s*\d+d?vh\)\]/.test(line)) {
            violations.push(
              `[SHOWCASE_CHROME] ${rel}:${idx + 1} hardcodes showcase viewport height (${line.trim()}). Default to h-full w-full and keep preview framing in src/demos/ or src/App.tsx.`,
            );
          }
        });

        const phys = text.match(
          /(?<![a-zA-Z0-9-])(ml-|mr-|pl-|pr-|left-|right-|text-left|text-right|border-l-|border-r-)/g,
        );
        if (phys) {
          violations.push(`[PHYSICAL_TAILWIND] ${rel} uses physical classes: ${[...new Set(phys)].join(", ")}`);
        }
        if (text.includes("inline-block") && text.includes("col-start-1")) {
          violations.push(
            `[LAYOUT_MISMATCH] ${rel} contains both 'inline-block' and 'col-start-1' (verify parent is inline-grid/grid)`,
          );
        }
        if (/data-tone=/.test(text) && !/data-\[tone=/.test(text) && !/text-tone-|bg-tone-|--tone-/.test(text)) {
          warnings.push(
            `[DEAD_DATA_ATTR] ${rel} sets data-tone without any matching Tailwind data-[tone=...] or tone token class.`,
          );
        }
      }

      if (entry.name.endsWith(".css")) {
        cssFiles.push({ rel, lines: lines.length });
        const physCss = text.match(
          /\b(margin-left|margin-right|padding-left|padding-right|border-left|border-right|text-align:\s*(?:left|right))\b/g,
        );
        if (physCss) {
          violations.push(`[PHYSICAL_CSS] ${rel} uses physical properties: ${[...new Set(physCss)].join(", ")}`);
        }
        if (/^\s*(html|body|#root|\*)\s*[,{]/m.test(text)) {
          violations.push(`[GLOBAL_CSS] ${rel} mutates global selectors (html/body/#root/*)`);
        }
      }

      if (/\.(ts|tsx|css|md|json)$/.test(entry.name)) {
        const brandHits = text.match(/\b(uiarc|@uiarc|ArcProvider|Arc UI|Arc's|Arc’s)\b|--ac-|\.ac-/g);
        if (brandHits) {
          violations.push(`[BRAND_LEAK] ${rel} contains competitor branding: ${[...new Set(brandHits)].join(", ")}`);
        }
      }
    }
  }

  walk(resolvedTarget);

  if (cssFiles.length > 1) {
    violations.push(
      `[CSS_SPRAWL] Found ${cssFiles.length} CSS files (${cssFiles.map((f) => f.rel).join(", ")}). Maximum allowed is 1 (tokens.css).`,
    );
  }

  // Validate INTEGRATION.md (MCP payload contract)
  const docsPath = path.join(resolvedTarget, "INTEGRATION.md");
  if (!fs.existsSync(docsPath)) {
    violations.push(`[MISSING_DOCS] INTEGRATION.md must exist inside ${targetDir}`);
  } else {
    const docsText = fs.readFileSync(docsPath, "utf8");
    const missingHeadings = REQUIRED_DOC_HEADINGS.filter(
      (heading) => !new RegExp(`^${heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "im").test(docsText),
    );
    if (missingHeadings.length > 0) {
      violations.push(`[DOCS_CONTRACT] INTEGRATION.md is missing required MCP headings: ${missingHeadings.join(", ")}`);
    }
  }

  // Validate registry-item.json + Dependency Sync Gate
  const manifestPath = path.join(resolvedTarget, "registry-item.json");
  if (!fs.existsSync(manifestPath)) {
    violations.push(`[MISSING_MANIFEST] registry-item.json must exist inside ${targetDir}`);
  } else {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      const requiredFields = ["name", "type", "kind", "tier", "title", "description", "dependencies"];
      const missingFields = requiredFields.filter((f) => manifest[f] === undefined || manifest[f] === "");
      if (missingFields.length > 0) {
        violations.push(`[INVALID_MANIFEST] registry-item.json missing required fields: ${missingFields.join(", ")}`);
      }
      if (!["component", "block", "screen"].includes(manifest.kind)) {
        violations.push(`[INVALID_MANIFEST] registry-item.json kind must be "component", "block", or "screen" (got "${manifest.kind}")`);
      }
      if (expectedKind && manifest.kind !== expectedKind) {
        violations.push(`[INVALID_MANIFEST] Folder "${parentFolder}/" expects kind "${expectedKind}", got "${manifest.kind}"`);
      }
      const expectedType = manifest.kind === "component" ? "registry:ui" : "registry:block";
      if (manifest.type && manifest.type !== expectedType) {
        violations.push(`[INVALID_MANIFEST] kind "${manifest.kind}" expects shadcn type "${expectedType}", got "${manifest.type}"`);
      }
      if (!["free", "pro"].includes(manifest.tier)) {
        violations.push(`[INVALID_MANIFEST] tier must be "free" or "pro" (got "${manifest.tier}")`);
      }
      const regDeps = Array.isArray(manifest.registryDependencies) ? manifest.registryDependencies : [];
      if (regDeps.some((d) => String(d).includes("arsh-foundation"))) {
        violations.push(`[INVALID_MANIFEST] registryDependencies must NEVER include "arsh-foundation" (host installs foundation.css once).`);
      }
      const declaredDeps = new Set(Array.isArray(manifest.dependencies) ? manifest.dependencies : []);
      const missingDeps = [...importedPackages].filter((pkg) => !declaredDeps.has(pkg));
      if (missingDeps.length > 0) {
        violations.push(
          `[DEP_MISMATCH] Imported npm package(s) missing from registry-item.json dependencies: ${missingDeps.join(", ")}`,
        );
      }
    } catch (err) {
      violations.push(`[INVALID_MANIFEST] Failed to parse registry-item.json: ${err.message}`);
    }
  }

  // Check project root for stale INTEGRATION.md
  let ancestor = path.dirname(resolvedTarget);
  for (let depth = 0; depth < 5; depth += 1) {
    const pkgPath = path.join(ancestor, "package.json");
    const rootDocs = path.join(ancestor, "INTEGRATION.md");
    if (fs.existsSync(pkgPath)) {
      if (fs.existsSync(rootDocs)) {
        const rootText = fs.readFileSync(rootDocs, "utf8");
        if (/\b(uiarc|@uiarc|Arc UI|Arc's|Arc’s)\b|--ac-|\.ac-/.test(rootText)) {
          violations.push(`[STALE_ROOT_DOCS] Project root ${rootDocs} contains stale competitor branding. Delete it.`);
        } else {
          warnings.push(`[STALE_ROOT_DOCS] Found INTEGRATION.md at project root (${rootDocs}). Keep docs inside item folders.`);
        }
      }
      break;
    }
    const parent = path.dirname(ancestor);
    if (parent === ancestor) break;
    ancestor = parent;
  }

  const totalTsLines = tsFiles.reduce((acc, f) => acc + f.lines, 0);
  const avgLines = tsFiles.length ? Math.round(totalTsLines / tsFiles.length) : 0;
  if (tsFiles.length > 70 && avgLines < 75) {
    warnings.push(
      `[OVER_FRAGMENTATION] ${tsFiles.length} TS/TSX files averaging only ${avgLines} lines. Consider consolidating tiny micro-files.`,
    );
  }

  console.log(`Audited ${targetDir}: ${tsFiles.length} TS/TSX files (avg ${avgLines} lines), ${cssFiles.length} CSS file(s).`);
  for (const w of warnings) console.warn("  WARN " + w);

  if (violations.length === 0) {
    console.log("  PASS: All Arsh UI mechanical audit gates passed!");
    return true;
  } else {
    console.error(`  FAIL: Found ${violations.length} violation(s):`);
    for (const v of violations) console.error("    - " + v);
    return false;
  }
}

const arg = process.argv[2];
if (!arg) {
  console.error("Usage: node scripts/audit-arsh.js <item-folder> | --all [arsh-root]");
  process.exit(2);
}

if (arg === "--all") {
  const arshRoot = path.resolve(process.argv[3] || "src/components/arsh");
  const tiers = ["components", "blocks", "screens"];
  const targets = [];
  for (const tier of tiers) {
    const dir = path.join(arshRoot, tier);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        targets.push(path.join(dir, entry.name));
      }
    }
  }
  if (targets.length === 0) {
    console.log(`No items found under ${arshRoot}/{components,blocks,screens}.`);
    process.exit(0);
  }
  let allPassed = true;
  for (const t of targets) {
    if (!auditItem(t)) allPassed = false;
  }
  process.exit(allPassed ? 0 : 1);
} else {
  if (!fs.existsSync(arg)) {
    console.error(`Path not found: ${arg}`);
    process.exit(2);
  }
  process.exit(auditItem(arg) ? 0 : 1);
}
