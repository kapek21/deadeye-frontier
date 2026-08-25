# Lovable Prompt #4 — Scene Integration Pack (Western Sniper look)

Packi 01–03 już mamy. Problem w grze: **cel-shade wrogowie „doklejają się”** na malowanym keyarcie ulicy — nie wygląda jak Western Sniper.

Cel packa 04: **ta sama scena, ta sama godzina złota, te same postaci — ale namalowane jak keyart**, z kontaktem z ziemią i peek-from-cover.

**Nie regeneruj:** HUD SVG, powerupy, VFX, stare idle/fire pack02 (zostają jako fallback), pełnych 10 key-artów biomów.

Skopiuj blok poniżej do Lovable.

---

```
Scene Integration asset pack for "Deadeye Frontier: Wanted Legends" (Pack 04).

PROBLEM TO SOLVE
Existing enemy sprites are hard-outline pulp comic. Biome key-arts (dusttown.jpg etc.) are painterly golden-hour plates.
In-game they look pasted on. We need character/prop assets that LOOK PAINTED INTO the same diorama as the key-art — like Famobi Western Sniper: one cohesive street scene, readable peeks from cover, soft contact, matching light.

ALREADY DELIVERED (do NOT regenerate):
- Pack02/03 comic-outline idle/aim/fire/hit/death (keep as fallback — do not overwrite those folders)
- Full HUD / powerups / VFX SVGs
- All 10 biome key-arts (dusttown.jpg, canyon.jpg, train.jpg, …)

WE ANIMATE IN PIXI. One key pose per state. No multi-frame strips. No turnarounds. No collage sheets as the only deliverable — ZIP must be individual files.

═══════════════════════════════════════
STYLE LOCK (CRITICAL — match key-art, NOT pack02 outline)
═══════════════════════════════════════
Reference lighting from existing dusttown.jpg / canyon.jpg:
- Golden-hour / late sun, warm orange–amber wash
- Soft painterly edges (NOT thick black cel outlines)
- Light dust haze, subtle atmospheric depth
- Characters share the SAME paint language as the buildings and sky
- Soft contact shadow under feet / along cover lip (baked softly, not a hard drop-shadow sticker)
- Silhouette still readable at ~64px width
- Palette still western: sand #E8D4A8, crimson #8B1E1E, brass #C4A35A, gunmetal #2A2F36, indigo #1A2233, powder #F2E6C9, sage #6B7F5A — but RENDERED like the key-art paint, not flat cel fills

Facing: enemies face toward camera / slightly RIGHT (player snipes from "south" of Main Street). Consistent across all.

Canvas:
- Characters: 512×768 transparent PNG
- Cover peeks may use 640×768 if needed for prop+body
- Props: transparent PNG, roughly 256–512 tall
- Filenames: lowercase_underscores
- Clean alpha, no black matte, no checkerboard baked in

ZIP root folders (NEW tree — do not overwrite pack02 paths):
  pack04/enemies/{archetype}/{pose}/
  pack04/heroes/vance/
  pack04/biomes/dust_town/
  pack04/biomes/canyon/
  pack04/props/
  pack04/ui/  (only if listed below)

═══════════════════════════════════════
A) DUST TOWN — hero keyart refresh (1 plate)
═══════════════════════════════════════
pack04/biomes/dust_town/biome_dusttown_keyart_v2.jpg
- 1920×900 (or 2048×1024) painted Main Street diorama
- Same vibe as dusttown.jpg but CLEANER for gameplay: clear street band for characters, readable porch / balcony / alley cover pockets
- NO characters baked into the plate (empty stage — we overlay sprites)
- Warm sunset, water towers / wooden facades OK
- Leave a clear mid-ground "standing line" ~60–70% down the frame where boots will sit

═══════════════════════════════════════
B) ENEMIES — painted integration set (10 archetypes × 4 poses)
═══════════════════════════════════════
Archetypes (same IDs):
outlaw_grunt, bottle_bomber, shield_drifter, rooftop_sniper, runner_flanker,
hostage_taker, heavy_brute, trick_shooter, curve_duelist, miniboss_bounty

For EACH archetype export these poses under pack04/enemies/{archetype}/ :
1. idle — ready behind/near cover, boots planted, soft ground contact
2. peek — head/shoulders rising from cover (crate, barrel, porch post, window sill — costume-appropriate). Cover edge readable.
3. aim — telegraph / about to shoot; weapon toward camera plane
4. fire — muzzle moment / recoil start (still painted style)

PLUS only where needed:
- runner_flanker: run_key (mid-stride, dust kick soft)
- shield_drifter: weakpoint_exposed
- hostage_taker: keep civilian SEPARATE
- civilian_npc: idle + fear (painted style, scale ~0.9)
- miniboss_bounty: idle + aim only is OK if timeboxed, but prefer all 4

Costume identity must stay recognizable vs pack02 (same hat/coat/prop language) so players still read archetypes — only the RENDER shifts to painterly keyart match.

═══════════════════════════════════════
C) COVER PROPS — grounded, same paint language
═══════════════════════════════════════
pack04/props/ (transparent PNG, perspective matching dust-town street):
- prop_crate_front.png
- prop_barrel_side.png
- prop_wagon_angled.png
- prop_porch_post.png
- prop_water_trough.png
- prop_sandbag_low.png
- prop_powder_keg.png

Each: sits on a soft contact shadow; lighting matches keyart_v2 sun from the LEFT/UPPER-LEFT.

═══════════════════════════════════════
D) HERO Vance — painted combat keys (optional but preferred)
═══════════════════════════════════════
pack04/heroes/vance/
- hero_vance_idle_0.png
- hero_vance_scope_0.png
- hero_vance_fire_0.png
Same painterly style; 512×768 transparent. Only if it does not dilute enemy quality — enemies are priority.

═══════════════════════════════════════
E) SCOPE / CROSSHAIR polish (small)
═══════════════════════════════════════
pack04/ui/
- scope_reticle_painted.svg (or PNG) — circular rifle glass, brass ticks, subtle dust on lens, NOT neon
- crosshair_iron_sights.png — simple open-sight for unscoped look

═══════════════════════════════════════
PAGE UX
═══════════════════════════════════════
- Sticky sections: Keyart / Enemies / Props / Hero / UI
- Checkerboard behind transparencies
- Side-by-side compare card: "OLD cel outline vs NEW painted" using one grunt idle (label clearly)
- Download PNG per card + Download ZIP (preserve pack04/ folder tree)
- Contact sheets OK for preview; ZIP = individual files

CONSTRAINTS
- Focused quality pack (~55–70 files). Dust Town first.
- Do NOT regenerate HUD meters, powerups, VFX bursts, or other biomes' full keyarts.
- Do NOT bake enemies into the keyart plate.
- Do NOT use thick comic ink outlines — that is the bug we are fixing.
- No gameplay mock canvas required.
```

---

## Po ZIP-ie
1. Rozpakuj do `public/assets/lovable/pack04/`
2. Daj znać — podpinam loader na `pack04` jako primary (pack02/03 = fallback)
3. Podmieniam `dusttown` keyart na `keyart_v2` w dioramie
