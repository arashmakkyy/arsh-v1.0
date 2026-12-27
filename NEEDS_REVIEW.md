# Needs Review — Quarantined Items

Items that failed independent review after 2 fix rounds. Never merged to main.
Each entry: branch + HEAD, exact remaining defects, evidence path. A manual
pass may be authorized later; until then these stay out of the registry.

## ai-workflow (component) — quarantined 2026-12-27

- Branch: `feat/ai-workflow` @ `34e200b` (worktree `~/workspace/arsh-worktrees/ai-workflow`)
- Evidence: `~/workspace/arsh-tools/wave1/ai-workflow/`
- Gates: all 5 PASS (audit, typecheck, build:registry, build, qa:item); isolation PASS.
- History: round-1 reject (hand-drawn app marks, 3.2s vs 3.1s, truncation, evidence
  mismatch) → fix 1 → reject (Gmail 430 vs 509ms sample mismatch, mobile parity,
  logo colors, Urgent chip dot) → fix 2 (all four fixed, verified) → final reject
  on remaining parity defects below.

Remaining defects (exact, from final independent re-review):
1. RTL inline gaps collapse (`fix2/ours-rtl.png`): "Maya Chenmaya.chen@ledgerline.io",
   "Triage bot#support", "SUP-482SSO sign-in fails…", "#support · @oncall" renders
   as "support · @oncall#". Name/detail inline spacing present in LTR disappears in RTL.
2. Run again icon wrong (`ai-workflow.tsx:149`): lucide `Play` for passed/failed phase;
   reference uses rotate/re-run circular-arrow. `Play` correct only for initial "Test run".
3. Fails state anatomy: reference Retry button right-aligned on error row with rotate
   icon; step "Failed" label and footer "Failed at Create issue" carry circled-! icon.
   Ours: Retry left-aligned under error text, no icons; error text red vs reference
   dark neutral.
4. Loading footer: ours shows "+ Add to Urgent"; reference footer is only
   "Loading steps". Skeleton bar widths differ.
5. Menu evidence stale: only fix1 menu shot (pre-upgrade black Linear, 430ms), menu sits
   higher than reference covering Classify output/duration. Current menu unverified;
   no fix2 menu/empty/loading re-shots.

Defects 1–3 are small, well-scoped fixes for a future authorized manual pass.

## arming-switch (component) — quarantined 2026-12-27

- Branch: `feat/arming-switch` @ `611d112` (worktree `~/workspace/arsh-worktrees/arming-switch`)
- Evidence: `~/workspace/arsh-tools/wave2/arming-switch/`
- Gates: all 5 PASS; isolation PASS.
- History: round-1 reject (cover translucency/geometry, tab, lamp bezel, plate/screws/bat,
  RTL period) → fix 1 → reject (open-cover pose, bezel, screws, tab/hinge, Ready dot)
  → fix 2 (improved, not fixed) → final reject below.

Remaining defects (exact, from final independent re-review):
1. Open cover: large opaque bright-blue rectangular box, tilted, hollow interior visible;
   reference smaller translucent deep-blue trapezoid sitting square above black panel,
   chrome hinge visible. All open/armed/dark states.
2. Lamp bezel still smaller, darker lens, thin ring; reference wide bright-silver bezel
   with outer groove/halo ring.
3. Closed cover wider/lighter blue than reference deep navy, inner vertical frame lines
   visible, chrome hinge barely visible; bottom tab still protrudes below plate bottom
   edge (clear in RTL shot); reference tab within plate.
4. Ready dot overcorrected tiny grey-green; reference brighter green with visible glow.
5. Screws improved but smaller/darker than reference.
