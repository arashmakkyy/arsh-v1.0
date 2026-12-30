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

## card-to-article (wave 3, quarantined 2026-12-27)
- Branch: `feat/card-to-article` @ c9cb7ae (preserved, do not merge as-is)
- All 5 gates pass; layout/typography/data/dark/RTL/mobile match reference.
- Defect: demo scene imagery still reads cartoon-flat illustration vs photographic reference at card/hero/mobile (Lisbon tram, chef hands/plate, pool house). Procedural SVG did not reach parity after 2 fix rounds. Needs real media assets or a dedicated art pass.

## cart-fly — quarantined 2026-12-27 (wave 4)
- Branch: `feat/cart-fly`, HEAD `6548913`, worktree `~/workspace/arsh-worktrees/cart-fly`
- Final reject after 2 fix rounds. All 5 gates pass; lamp/cups/carafe painterly-close.
- Remaining defect: linen throw reads as golden rolled bolster/loaf with horizontal banding + straw fringe at right end vs reference folded rectangular throw stack with layered fold edges + fringe along front drape edge. Needs real media asset or dedicated art pass.

## cover-flow — quarantined 2026-12-27 (wave 4, final reject fix 2 @58bcdcb, branch feat/cover-flow)
Mirror reflection/geometry match, but demo scene imagery still graphic/cartoon vs photographic reference (Lago Limides orange faceted cones/speckle caps/dotted-disc trees; Bixby Creek/Yosemite flat shapes). Needs real media assets or dedicated art pass.

## image-reveal — quarantined 2026-12-27 (fix round 2 final reject)
- Branch: `feat/image-reveal` @ fd74440 (worktree ~/workspace/arsh-worktrees/image-reveal)
- Gates: all 5 PASS (audit, typecheck, build:registry, build, qa:item). Same-state evidence OK.
- Defects: scene imagery still flat cartoon at tile size — Drive car rounded yellow beetle/schematic occupants vs modeled front-three-quarter convertible; Villa pale flat disc/flat turquoise pool band/glyph loungers vs curved villa caustics/shadow; Sail flat red triangle/plank hull vs modeled yacht/wake. Island closest.
- Needs: real media assets or dedicated art pass. Do not merge.

## lightbox-gallery — quarantined 2026-12-27 (fix round 2 final reject)
- Branch: `feat/lightbox-gallery` @ 3a6af21 (worktree ~/workspace/arsh-worktrees/lightbox-gallery)
- Gates: all 5 PASS. Same-state evidence OK.
- Defects: scenes still flat cartoon at viewer size — Oranges stacked flat circles/graphic bowl vs modeled fruit/chrome bowl; Chair flat blue rectangles/wire frame; Wave graphic teal dome; Balcony/Cliff/Stairs/Gull flat. Umbrella/Tram closest.
- Needs: real media assets or dedicated art pass. Do not merge.

## now-playing — quarantined 2026-12-27 (fix round 2 final reject)
- Branch: `feat/now-playing` @ 6b1276a (worktree ~/workspace/arsh-worktrees/now-playing)
- Gates: all 5 PASS.
- Defect: Undertow still near-symmetric towers + narrow inverted-V wedge vs reference wide asymmetric sky wedge/right tower sweep. Other tracks painterly-close.
- Needs: dedicated art pass. Do not merge.

## orbit-menu — quarantined 2026-12-28 (fix round 2 final reject)
- Branch: `feat/orbit-menu` @ f5a890a (worktree ~/workspace/arsh-worktrees/orbit-menu)
- Gates: all 5 PASS.
- Defects: hut flat red triangle/schematic window; white-triangle snow on flat ridges; flat ochre foreground; dark evidence mismatched.
- Needs: real media assets or dedicated art pass. Do not merge.

## page-curl — quarantined 2026-12-28 (fix round 2 final reject)
- Branch: `feat/page-curl` @ f9f558c (worktree ~/workspace/arsh-worktrees/page-curl)
- Gates: all 5 PASS. Same-state dark/mobile evidence OK.
- Defects: cover flat blue blob chair/twiggy plant; sunroom cartoon chairs/lollipop plants; woven schematic chair. Lamp/bed closest.
- Needs: real media assets or dedicated art pass. Do not merge.

## photo-grid — quarantined 2026-12-28 (fix round 2 final reject)
- Branch: `feat/photo-grid` @ d0d0152 (worktree ~/workspace/arsh-worktrees/photo-grid)
- Gates: all 5 PASS.
- Defects: scenes flat cartoon — Palm Canyon schematic palms/flat road, pool graphic water, Orange flat wall, motel/car/door/sunset flat.
- Needs: real media assets or dedicated art pass. Do not merge.

## product-gallery — quarantined 2026-12-28 (fix round 2 final reject)
- Branch: `feat/product-gallery` @ 175f94e (worktree ~/workspace/arsh-worktrees/product-gallery)
- Gates: all 5 PASS. Paired RTL evidence OK.
- Defects: bedroom frontal rectangular pillows/duvet, glyph lamp; forest flat slabs; viewer flat beige rects.
- Needs: real media assets or dedicated art pass. Do not merge.

## spoiler-dust — quarantined 2026-12-28 (fix round 2 final reject)
- Branch: `feat/spoiler-dust` @ edf2300 (worktree ~/workspace/arsh-worktrees/spoiler-dust)
- Gates: all 5 PASS. Chat geometry, dust veil, dark/mobile/RTL, iridescent avatar orb OK.
- Defects: revealed venue photo still flat illustration vs photographic reference at 292px bubble (counter flat blue-tile slab, glyph stools, schematic alcove tree, flat bottle rows/globes) after 2 fix rounds.
- Needs: real media assets or dedicated art pass. Do not merge.

## activity-terrain (block) — quarantined 2026-12-28
- Branch: `feat/activity-terrain` @651970d (fix round 2 FINAL, rejected)
- Defect: column height/saturation profile still off after 2 fix rounds — fix1 tall slender deep pillars, fix2 plateau undershot with pale gray-blue sides vs reference saturated blue modeled faces (desktop/dark/mobile/errors).
- Needs: dedicated terrain-projection fitting pass against measured reference profile.

## delivery-tracker (block) — quarantined 2026-12-29
- Branch: `feat/delivery-tracker` @ `917bcde` (fix 2 final rejected, all 5 gates pass)
- Defects: courier orb washed flat vs glossy pastel teal-rim reference (center rgb188,239,214 vs ref 150,224,174); delivered hero/thumb imagery anatomy/framing (slender chair ~55% beige room vs chunky slab-oak close crop ~85% blue window light; carafe bottles vs close cobalt scene); delivered updates third row not hard-clipped mid-glyph.
- Needs: dedicated orb-gloss + imagery-matching pass in quarantine phase (cap lifted, rebuild option).

## customer-galaxy (block) — quarantined 2026-12-29
- Branch: `feat/customer-galaxy` @ `90ebd24` (fix 2 final rejected, all 5 gates pass)
- Defects: core rounder/taller with saturated rim ring vs flat inclined pale ellipse (radial coverage bands off); arms detached white gap + chunky saturated dots vs thin sparse pale dust trails continuous from core; plan discs dense saturated vs pale airy packing.
- Needs: dedicated galaxy-layout fitting pass in quarantine phase (cap lifted, rebuild option).

## document-extract (block) — quarantined 2026-12-29
- Branch: `feat/document-extract` @ `3a1f1e0` (fix 2 final rejected, all 5 gates pass)
- Defects: Extract leading swap-arrows glyph missing (text-only, narrower; Extract-again glyph differs); line-items description hard-clips no ellipsis; footer confidence bars saturated + "2 to check" amber vs pale pastel + near-black; mobile rounded card border vs borderless full-bleed, sheet clips earlier; email sheet content window clips bottle row, file-menu focus border missing; dead motion.ts bridge.
- Needs: glyph harvest, ellipsis, footer palette, mobile anatomy, email window pass in quarantine phase (cap lifted, rebuild option).

## exploded-view (block) — quarantined 2026-12-29
- Branch: `feat/exploded-view` @ `a00239d` (fix 2 final rejected, all 5 gates pass)
- Defects: Tavola thumb muted dark-brown drawn disc vs bright saturated-amber photographic interior (amber glow upper half, thick near-black counter band ~62%, bright warm-orange bottom, elongated red smear, textured blue seat patch); sampled means close but anatomy/texture distinguishable at display size.
- Needs: dedicated Tavola imagery pass (photoreal asset or finer drawn art) in quarantine phase (cap lifted, rebuild option).

## glass-split-signin (block) — quarantined 2026-12-29
- Branch: `feat/glass-split-signin` @ `db700f2` (fix 2 final rejected, all 5 gates pass)
- Defects: media panel straight receding fin wall vs reference bent ribbed-glass S-curve wave (crest diagonal top-center, concave trough mid-left, pale sky top-left, fin band exits right ~55%, caustic floor lower-left ~40%); mobile strip flat fins vs arched crest with amber. Form side pixel-matched; account orb fixed.
- Needs: dedicated media-imagery pass in quarantine phase (cap lifted, rebuild option).

## invite-people (block) — quarantined 2026-12-29
- Branch: `feat/invite-people` @ `5c6342f` (fix 2 final rejected, all 5 gates pass)
- Defect: team-stack orb visible crescents pale flat washes vs reference saturated pools (orb1 magenta-violet, orb2 pink/cyan split, orb3 blue/cyan); saturated pool centers hidden under overlap, disc-mean Δ≤16 but visible anatomy distinguishable. Tyler orb, RTL, geometry all match.
- Needs: move saturated secondary pools into visible crescent of each overlapped orb + deepen crescent saturation in quarantine phase (cap lifted, rebuild option).
