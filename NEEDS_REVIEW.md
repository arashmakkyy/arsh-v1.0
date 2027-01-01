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

## layout-morph (block) — quarantined 2026-12-29
- Branch: `feat/layout-morph` @ `0724292` (fix 2 final rejected under old cap, all 5 gates pass)
- Defects: maker orbs matte single-hue vs iridescent multi-hue glossy pools (disc-mean Δ up to 43); product photo composition (lamp solid slab vs open-frame shelf, throw folded vs draped fringe, carafe yellow-dominant, dusk dark silhouette vs bright island, chair panel); helix wider/upright blank side faces vs tight rotated cylinder, carousel neighbour −2.4w/+4.9h flatter tilt.
- Needs: orb pools to sampled means Δ≤15, photo composition pass, helix/carousel 3D fitting in quarantine phase (cap lifted, rebuild option).

## login (block) — quarantined 2026-12-29
- Branch: `feat/login` @ `022b235` (fix 3 final rejected, all 5 gates pass)
- Defects: split photo composition (ref horizontal S-ribbon tip ~35% exiting right, sky both top corners, mid-right balustrade, steps to mid-height; ours near-vertical ribbon tip ~55%, sky right half, steps lower-left); account orb pale split disc vs saturated coral core + cyan crescent; mobile header "No account?" hidden at 354 vs ref visible.
- Needs: dedicated photo-composition pass (crop/fit to reference framing), orb pool pass, mobile breakpoint check in quarantine phase (cap lifted, rebuild option).

## media-player (block) — quarantined 2026-12-30
- Branch: `feat/media-player` @ `d5a9286` (fix 3 final rejected, all 5 gates pass)
- Defects: Morning tide cover (ref smooth blue crest right-of-center, smooth peach-pink sky, small sun at barrel center, calm dark sea; ours larger textured teal barrel, orange-red cloud-banded sky, sun low in tunnel mouth); Glass garden cover (ref smaller centered leaf, spadix center-right, modest corner leaves, bright cobalt; ours larger yellow-green edge-to-edge, spadix left-of-center).
- Needs: dedicated photo-composition pass (crop/fit to reference framing) in quarantine phase (cap lifted, rebuild option).

## notification-preferences (block) — quarantined 2026-12-30
- Branch: `feat/notification-preferences` @ `322d7ee` (fix3 final, cap-3). All 5 gates pass.
- Defects: toast actor orb flat pale vs glossy saturated teal-green with cyan rim/highlight; RTL preview subtitle/channel headers left-aligned vs reference inline-start (right) mirror.
- Quarantine fix: orb rim/gloss anatomy pass + RTL aside alignment, re-shoot toast/rtl.

## offices-map (block) — quarantined 2026-12-30
- Branch: `feat/offices-map` @ `dff1082` (fix3 final, cap-3). All 5 gates pass.
- Defects: team orbs matte vs glossy glass (highlight, saturated pool, deep rim, cyan crescent); LA/Sydney/Lisbon/Tokyo photo composition (silver sails/sky wedge, lane pool+bridge, arch+table centered, lantern scale).
- Quarantine fix: orb anatomy pass + dedicated photo-composition pass (crop/fit), re-shoot all rows. Demo photo assets binary — check before push.
- profile-page (block) — quarantined 2026-12-30, branch feat/profile-page @ba37640 (fix3 final), all 5 gates pass. Defects: avatar orb matte pastel vs glossy iridescent (specular crown, saturated magenta/pink pools, deep blue-violet edge, defined cyan rim); Northwind cover wide room shot vs close crop (brick+tree left, large blue chairs bottom-cropped, metallic desk right foreground, large red lamp right); mobile evidence overlay. Quarantine phase: orb anatomy + close-crop photo pass + mobile no-overlay, re-shoot light/projects/dark/rtl/mobile.
- release-readiness (block) — quarantined 2026-12-30, branch feat/release-readiness @f09121e (fix3 final), all 5 gates pass. Defect: owner orbs flat vs glossy (Marcus deeper green core cyan pools dark teal rim; Emma highlight band thin tan crescent). Quarantine phase: orb anatomy identical light/dark, re-shoot light/dark/mobile/ready/rtl/released.
- prompt-studio (block) — quarantined 2026-12-30, branch feat/prompt-studio @4388290 (fix3 final, cap-3), all 5 gates pass. Defects: versions-menu orbs v4/v1 paler mint thick dark-teal rim, no green core/cyan bottom crescent (ref bright glossy green core upper-right, cyan highlight + bottom crescent, thin rim; v1 brighter than v4); v2 violet pool larger/darker, centre paler. Quarantine phase: orb core/crescent/thin-rim pass, contained violet pool, re-shoot versions-menu.
- seat-map (block) — quarantined 2026-12-30, branch feat/seat-map @31ee354 (fix3 final, cap-3), all 5 gates pass. Defect: piano thumbnail pale-golden soundboard center/right brighter (mean Δ16,10,9) vs ref dark near-black lid mass top/center, smaller deeper-golden soundboard lower-right, keys lower-left. Quarantine phase: dedicated photo-composition pass (crop/fit or regenerate), match mean tone, re-shoot light/dark/tier-premium/mobile. Demo piano.webp binary — check before push.
- scroll-story (block) — quarantined 2026-12-30, branch feat/scroll-story @5bf1cd9 (fix3 final, cap-3), all 5 gates pass. Defect: orbs washed/flat (Jasmine pale wash vs saturated pink/magenta cyan bottom; Hannah flat pale-mint vs glossy yellow-green deep teal bottom; Andre violet pools missing Δ15,15,1; Ava paler wash Δ3,11,15). Quarantine phase: orb saturation/gloss/rim anatomy per person identical light/dark, re-shoot light/step2/dark.
- revenue-globe (block) — quarantined 2026-12-30, branch feat/revenue-globe @a645765 (fix3 final, cap-3), all 5 gates pass. Defects: arc set/phase + city markers (ref short faint arc, larger dark-gray dots; ours long Toronto/Miami arcs, longer stubs, tiny markers); landmass (NA east coast truncated, Greenland detached blob, Africa narrower, Fibonacci spiral vs lat-row dots, denser/darker); HQ label too pale. Quarantine phase: arc/marker anatomy at sample instant, coastline/dot texture, label tone, re-shoot light/dark/rtl/mobile.
- semantic-zoom (block) — quarantined 2026-12-31, branch feat/semantic-zoom @da863b3 (fix3 final, cap-3), all 5 gates pass. Defects: people orbs pale/washed wrong end hues vs glossy saturated (first pink/cyan magenta pool, last saturated magenta/violet; team/project stacks same); chip truncation later than ref + doing-icons paler + people line untruncated. Quarantine phase: orb saturation/rim/gloss + hue order, chip truncation/icon tone, re-shoot all rows.
- settings-page (block) — quarantined 2026-12-31, branch feat/settings-page @5938de4 (fix3 final, cap-3), all 5 gates pass. Defect: orb straight-edged pale stripe vs curved thick cream band + saturated bottom crescent + specular streak (band Δ35,20,18; crescent Δ46,15,27). Quarantine phase: curved band/crescent/streak anatomy identical light/dark, re-shoot light/dark/notifications.
- seat-manager (block) — quarantined 2026-12-31, branch feat/seat-manager @9c40562 (fix3 final, cap-3), all 5 gates pass. Defect: orbs overshot darker/saturated wrong anatomy vs pale glossy (Emma Δ40,7,3; Jasmine Δ32,7,17; Daniel Δ16,5,13; Nathan inverse). Quarantine phase: per-person pale-glass pool/crescent/rim at ref lightness identical light/dark, re-shoot light/dark/mobile.
- task-breakdown (block) — quarantined 2026-12-31, branch feat/task-breakdown @98abf8a (fix3 final, cap-3), all 5 gates pass. Defect: orbs pale/flat vs glossy deep-rim (Sofia Δ15,19,12; Daniel Δ10,15,14; Ava Δ6,7,12; Andre Δ5,11,5). Quarantine phase: glossy saturated pool + deep rim crescent + specular per person identical light/dark, re-shoot all rows + crop.
- team-showcase (block) — quarantined 2026-12-31, branch feat/team-showcase @7bf0e6e (fix3 final, cap-3), all 5 gates pass, demo portrait webps binary. Defect: portrait composition all five (head scale/position, hair mass, gaze, wardrobe fill/tone, wall/shadow). Quarantine phase: composition pass to ref framing, re-shoot light/filmstrip/list/dark/rtl/mobile.
- sidebar (block) — quarantined 2026-12-31, branch feat/sidebar @a736d21 (fix3 final, cap-3), all 5 gates pass. Defect: orbs flatter/paler (Marcus flat mint, Jasmine pale, Sofia pale, Address flat teal Δ5,-16,-3, Payment muted). Quarantine phase: glossy pool/crescent/rim/specular per person identical light/dark, re-shoot rail/workspace/inbox/docs.
- team-members (block) — quarantined 2026-12-31, branch feat/team-members @cace8e6 (fix3 final, cap-3), all 5 gates pass. Defect: orbs flatter/less saturated, pool/crescent muted (Emma tan crescent missing Δ11,9,-2; Jasmine Δ-6,-15,3; Ava/Jordan cyan crescent; Priya pale). Quarantine phase: saturated pool/crescent/dark-rim/specular per person identical light/dark, re-shoot light/dark/rtl/mobile + crop.
- testimonial-stage (block) — quarantined 2026-12-31, branch feat/testimonial-stage @21b833d (fix3 final, cap-3), all 5 gates pass, demo portrait webps binary. Defect: portrait composition all three (expression, chin/garment %, gaze, wardrobe fill/tone, wall). Quarantine phase: composition pass to ref framing, re-shoot light/dark/rtl/mobile/marcus/sofia.
- turntable-viewer (block) — quarantined 2026-12-31, branch feat/turntable-viewer @1f44483 (fix3 final, cap-3), all 5 gates pass, demo still webps binary. Defects: dome/baffle/driver/base anatomy (tombstone vs flat-top, tilted knob, oval baffle, glossy cones, thin disc base); dark glow bars/reflection; 90° silhouette/glass; smoked ~19 darker. Quarantine phase: stills to ref anatomy, dark luminous clean, 90° frosted flat-top, re-shoot all rows.
- zoom-into-ui (block) — quarantined 2026-12-31, branch feat/zoom-into-ui @3128f06 (fix3 final, cap-3), all 5 gates pass. Defect: orbs overshot saturated flat vs pale glossy multi-hue (Chloe Δ7,-16,-22; Marcus Δ-7,4,-17; Emma Δ-7,1,6). Quarantine phase: glossy pool/crescent/rim/specular per person at ref lightness/hue identical light/dark, re-shoot all rows + level3 crop.
