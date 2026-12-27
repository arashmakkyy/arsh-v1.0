#!/usr/bin/env node
/**
 * Arsh UI — Automated Runtime & DOM Geometry QA Gate (Gate 5)
 * Usage: node scripts/qa-item.mjs <slug> [--url=http://localhost:5173]
 *
 * Mechanically verifies inside real headless Chromium:
 *  1. Zero console errors / uncaught page errors
 *  2. Webfonts loaded (Inter / Geist) via document.fonts.ready
 *  3. Lucide icon stroke-width <= 1.75 (catches default strokeWidth=2 regression)
 *  4. Dark mode (.dark & [data-theme="dark"]) + dark accent override (violet != neutral)
 *  5. Zero horizontal overflow across 1440px, 390px, 320px, LTR & dir="rtl"
 *  6. Zero floating toast/status overlap over header action buttons & clickable interactive controls
 *  7. Keyboard Tab focusability & prefers-reduced-motion: reduce stability
 */
import process from "node:process";

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const urlArg = args.find((a) => a.startsWith("--url="));
const baseUrl = (urlArg ? urlArg.slice(6) : "http://localhost:5173").replace(/\/$/, "");

if (!slug) {
  console.error("Usage: node scripts/qa-item.mjs <slug> [--url=http://localhost:5173]");
  process.exit(1);
}

let chromium;
try {
  ({ chromium } = await import("playwright-core"));
} catch {
  console.error("playwright-core is not installed. Run: npm i -D playwright-core");
  process.exit(1);
}

const failures = [];
const notes = [];

function demoUrl({ theme = "light", dir = "ltr", accent = "blue" } = {}) {
  const params = new URLSearchParams({ item: slug, clean: "1", theme, dir, accent });
  return `${baseUrl}/?${params.toString()}`;
}

async function runCheck(browser, label, opts) {
  const { width, height, theme, dir, accent, reducedMotion = false, checkFonts = false, checkStroke = false, checkFocus = false } = opts;
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: reducedMotion ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  // Fonts ship locally via @fontsource-variable; never depend on Google Fonts CDN in QA.
  await page.route("**fonts.googleapis.com**", (r) => r.fulfill({ contentType: "text/css", body: "" }));
  await page.route("**fonts.gstatic.com**", (r) => r.abort());
  const consoleErrors = [];
  const pageErrors = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(String(err)));

  const targetUrl = demoUrl({ theme, dir, accent });
  try {
    await page.goto(targetUrl, { waitUntil: "networkidle", timeout: 25000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(350);
  } catch (err) {
    failures.push(`[${label}] Navigation failed for ${targetUrl}: ${err.message}`);
    await context.close();
    return null;
  }

  // Enforce dir/theme attributes on html if App.tsx URL params don't cover all combinations
  await page.evaluate(({ theme, dir, accent }) => {
    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.setAttribute("data-accent", accent);
  }, { theme, dir, accent });
  await page.waitForTimeout(150);

  if (consoleErrors.length > 0) {
    failures.push(`[${label}] Console errors (${consoleErrors.length}): ${consoleErrors[0]}`);
  }
  if (pageErrors.length > 0) {
    failures.push(`[${label}] Page errors (${pageErrors.length}): ${pageErrors[0]}`);
  }

  const metrics = await page.evaluate(() => {
    const docEl = document.documentElement;
    const overflowX = docEl.scrollWidth - docEl.clientWidth;

    // 1. Check loaded fonts
    const loadedFonts = [...document.fonts]
      .filter((f) => f.status === "loaded")
      .map((f) => f.family.replace(/['"]/g, ""));

    // 2. Check Lucide stroke-width
    const lucideIcons = [...document.querySelectorAll("svg.lucide")];
    const heavyIcons = lucideIcons
      .map((svg) => parseFloat(getComputedStyle(svg).strokeWidth || "2"))
      .filter((w) => !Number.isNaN(w) && w > 1.75);

    // 3. Check computed surface & accent tokens
    const rootStyle = getComputedStyle(docEl);
    const surfaceColor = rootStyle.getPropertyValue("--surface").trim();
    const accentColor = rootStyle.getPropertyValue("--accent").trim();
    const bodyBg = getComputedStyle(document.body).backgroundColor;

    // 4. Overlap gate: floating overlays/toasts must NOT intersect visible header action buttons
    const headerButtons = [...document.querySelectorAll("header button, [data-primary-action]")]
      .map((el) => ({ el, r: el.getBoundingClientRect(), text: (el.textContent || el.getAttribute("aria-label") || "").trim() }))
      .filter(({ r }) => r.width > 4 && r.height > 4);

    const floatingOverlays = [...document.querySelectorAll('[role="status"], [role="alert"]')]
      .filter((el) => !el.classList.contains("sr-only"))
      .map((el) => ({ el, r: el.getBoundingClientRect(), text: (el.textContent || "").trim().slice(0, 40) }))
      .filter(({ r }) => r.width > 10 && r.height > 10);

    const overlaps = [];
    for (const ov of floatingOverlays) {
      for (const btn of headerButtons) {
        if (ov.el.contains(btn.el) || btn.el.contains(ov.el)) continue;
        const ix = Math.max(0, Math.min(ov.r.right, btn.r.right) - Math.max(ov.r.left, btn.r.left));
        const iy = Math.max(0, Math.min(ov.r.bottom, btn.r.bottom) - Math.max(ov.r.top, btn.r.top));
        if (ix * iy > 25) {
          overlaps.push(`Overlay "${ov.text}" overlaps header button "${btn.text}" (${Math.round(ix)}x${Math.round(iy)}px)`);
        }
      }
    }

    // 5. Clickability / occlusion check on visible interactive buttons (sample up to 25)
    const occluded = [];
    const buttons = [...document.querySelectorAll("main button:not(:disabled), [data-arsh-root] button:not(:disabled)")]
      .filter((el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.visibility !== "hidden" && s.opacity !== "0" && r.width > 8 && r.height > 8 && r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth;
      })
      .slice(0, 25);

    for (const btn of buttons) {
      const r = btn.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (hit && !btn.contains(hit) && !hit.contains(btn)) {
        const hitRole = hit.getAttribute?.("role") || hit.tagName;
        const btnLabel = (btn.textContent || btn.getAttribute("aria-label") || "button").trim().slice(0, 30);
        occluded.push(`Button "${btnLabel}" occluded at center by <${hitRole}>`);
      }
    }

    return {
      overflowX,
      loadedFonts: [...new Set(loadedFonts)],
      lucideCount: lucideIcons.length,
      heavyIconCount: heavyIcons.length,
      surfaceColor,
      accentColor,
      bodyBg,
      overlaps,
      occluded: occluded.slice(0, 5),
    };
  });

  if (metrics.overflowX > 2) {
    failures.push(`[${label}] Horizontal overflow detected: +${metrics.overflowX}px`);
  }
  if (checkFonts && !metrics.loadedFonts.some((f) => /Inter|Geist/i.test(f))) {
    failures.push(`[${label}] Webfont Inter/Geist not loaded (loaded: ${metrics.loadedFonts.join(", ") || "none"})`);
  }
  if (checkStroke && metrics.heavyIconCount > 0) {
    failures.push(`[${label}] ${metrics.heavyIconCount}/${metrics.lucideCount} Lucide icons have stroke-width > 1.75 (expected 1.5)`);
  }
  for (const ov of metrics.overlaps) {
    failures.push(`[${label}] [OVERLAP] ${ov}`);
  }
  for (const oc of metrics.occluded) {
    failures.push(`[${label}] [OCCLUDED] ${oc}`);
  }

  if (checkFocus) {
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    const activeTag = await page.evaluate(() => document.activeElement?.tagName || "NONE");
    if (activeTag === "BODY" || activeTag === "NONE") {
      failures.push(`[${label}] Keyboard Tab did not focus any interactive element`);
    }
  }

  await context.close();
  return metrics;
}

const executablePath = process.env.QA_CHROME_PATH || undefined;
const browser = await chromium.launch({ headless: true, executablePath, args: ["--no-sandbox"] });
try {
  const lightDesk = await runCheck(browser, "desktop-light-ltr", {
    width: 1440, height: 900, theme: "light", dir: "ltr", accent: "blue",
    checkFonts: true, checkStroke: true, checkFocus: true,
  });
  const darkViolet = await runCheck(browser, "desktop-dark-violet", {
    width: 1440, height: 900, theme: "dark", dir: "ltr", accent: "violet",
  });
  const darkNeutral = await runCheck(browser, "desktop-dark-neutral", {
    width: 1440, height: 900, theme: "dark", dir: "ltr", accent: "neutral",
  });
  await runCheck(browser, "desktop-dark-rtl", {
    width: 1440, height: 900, theme: "dark", dir: "rtl", accent: "violet",
  });
  await runCheck(browser, "mobile-390-light", {
    width: 390, height: 844, theme: "light", dir: "ltr", accent: "blue",
  });
  await runCheck(browser, "mobile-320-light", {
    width: 320, height: 568, theme: "light", dir: "ltr", accent: "blue",
  });
  await runCheck(browser, "reduced-motion", {
    width: 1440, height: 900, theme: "light", dir: "ltr", accent: "blue", reducedMotion: true,
  });

  if (darkViolet && darkNeutral && darkViolet.accentColor === darkNeutral.accentColor) {
    failures.push(`[dark-accent] data-accent="violet" collapsed to neutral in dark mode (${darkViolet.accentColor})`);
  }
  if (lightDesk && darkViolet && lightDesk.surfaceColor === darkViolet.surfaceColor) {
    failures.push(`[dark-surface] --surface did not change between light and dark (${lightDesk.surfaceColor})`);
  }
  if (lightDesk) {
    notes.push(`fonts=[${lightDesk.loadedFonts.join(", ")}]`, `lucide=${lightDesk.lucideCount}`);
  }
} finally {
  await browser.close();
}

if (failures.length > 0) {
  console.error(`QA GATE FAIL for "${slug}" (${failures.length} issue(s)):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log(`QA GATE PASS for "${slug}" (7 browser profiles verified; ${notes.join(", ")})`);
