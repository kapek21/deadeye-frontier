# Lovable Prompt #2 — Representative Production Pack

**Wybór:** Representative pack (~80 assets).  
Lovable **nie** robi spójnych animacji klatka-po-klatce — to robi silnik (Pixi): tweeny, swap key-pose, squash, parallax.  
Lovable dostarcza: **1 key pose na stan**, UI SVG, ikony, VFX frames, biomy.

Skopiuj cały blok poniżej do Lovable.

---

```
Production asset pack for "Deadeye Frontier: Wanted Legends" — REPRESENTATIVE PACK ONLY.

CONTEXT
Pack #1 already exists (hero turnarounds, enemy lineup collage, 4 biome key-arts, weapons collage, textures, badge SVGs).
Do NOT recreate those collages/turnarounds.
We will animate in PixiJS ourselves. You must NOT generate multi-frame animation strips (no idle_0..idle_4 sequences). AI frame-to-frame drift is useless to us.
Instead: deliver ONE strong key pose per animation STATE as a separate transparent PNG. We will tween / swap / procedurally animate from those keys.

STYLE (match pack #1)
- Western pulp comic, cel-shade, bold outline, exaggerated silhouettes
- Palette: #E8D4A8 sand, #8B1E1E crimson, #C4A35A brass, #2A2F36 gunmetal, #1A2233 indigo, #F2E6C9 powder, #6B7F5A sage
- No purple neon, no photoreal, no cream-terracotta cliché
- Transparent PNG for sprites; SVG for HUD where possible
- Filename: lowercase_underscores, e.g. enemy_grunt_aim.png

PAGE
Single-page gallery with sticky nav, checkerboard behind transparencies, Download PNG per card, Download ZIP with folders:
enemies/{archetype}/, heroes/vance/, biomes/{id}/, powerups/, ui/, vfx/
No gameplay / fake game canvas.

═══════════════════════════════════════
A) ENEMIES — 1 KEY POSE PER STATE (transparent PNG)
═══════════════════════════════════════
Archetypes (10):
outlaw_grunt, bottle_bomber, shield_drifter, rooftop_sniper, runner_flanker,
hostage_taker, civilian_npc, heavy_brute, trick_shooter, curve_duelist, miniboss_bounty

For EACH enemy archetype export exactly these 5 poses (separate files, NOT a collage):
1. idle — neutral peek-ready stance
2. aim — telegraph / about to shoot (readable threat)
3. fire — muzzle moment / recoil start
4. hit — flinch / react
5. death — crumpled / falling key silhouette

PLUS for runner_flanker only: one run_key pose (mid-stride).
PLUS for shield_drifter: idle must show shield; also export weakpoint_exposed pose (shield gap visible).
PLUS hostage_taker: keep civilian as SEPARATE civilian_npc_idle + civilian_npc_fear (do not only bake into taker).

Technical:
- Canvas consistent: 512×768 px, character scaled to size chart (grunt 0.95, hero-ref 1.0, heavy 1.2, boss 1.25)
- Prefer 3/4 view facing the player/camera (diorama sniper readable), OR document one facing and stick to it for all
- Silhouette readable at 64px width
- Clean alpha, no black matte, no drop shadows baked into alpha edges

═══════════════════════════════════════
B) HERO — Marshal Cole Vance combat keys only
═══════════════════════════════════════
Transparent PNG, same canvas rules:
- vance_idle
- vance_scope
- vance_fire
- vance_recoil
- vance_hit
(Do not re-export full 4-view turnaround.)

═══════════════════════════════════════
C) BIOMES — 6 missing key-arts + modular layers for 2 templates
═══════════════════════════════════════
1) New key-art strips (1920×900), same lighting language as existing Dust Town:
- saloon_riot_interior
- riverboat_siege
- mine_entrance_standoff
- abandoned_fort_defense
- night_festival_raid
- desert_oil_yard

2) Modular transparent layers AS A TEMPLATE for exactly 2 biomes:
   - dust_town (even if key-art exists — we need layers)
   - canyon
Each must include separate PNGs:
- far_sky
- mid_buildings_or_terrain
- near_ground
- cover_crate
- cover_barrel
- cover_wagon_or_rock
- destructible_powder_keg
- hazard_hanging_lamp
Name: biome_{id}_{piece}.png
(Other biomes = key-art only in this pack; we will clone the layer recipe later.)

═══════════════════════════════════════
D) POWER-UP ICONS — 8 icons, single master size
═══════════════════════════════════════
Export one crisp master each at 128×128 transparent PNG (we scale in engine):
1. deadeye_focus
2. piercing_round
3. marked_targets
4. quick_reload
5. ricochet_coin
6. shock_flask
7. lucky_charm
8. bounty_frenzy
Must read at ~32px when scaled down. Simple shapes, high contrast.

═══════════════════════════════════════
E) FULL HUD / UI KIT — SVG primary
═══════════════════════════════════════
- logo_wordmark_deadeye_frontier (+ subtitle wanted_legends)
- crosshair_default
- scope_reticle_v1, scope_reticle_v2, scope_reticle_v3
- scope_vignette_mask
- hp_heart_full, hp_heart_empty
- ammo_round, ammo_cylinder
- combo_meter_frame, combo_meter_fill
- focus_meter_frame, focus_meter_fill
- powerup_slot_empty, powerup_slot_ready
- score_plaque, timer_plaque, objective_banner
- end_mission_results_panel (wanted-poster style)
- rank_badge_bronze_deputy
- rank_badge_silver_tracker
- rank_badge_golden_marshal
- rank_badge_legendary_bounty
- rank_badge_deadeye_immortal
- wanted_poster_frame
Also PNG fallbacks of the same if easy. Use CSS variables / fills matching the palette. No Inter/Roboto — western display for wordmark, condensed sans for HUD labels baked into SVG text only where needed (prefer shapes over text for meters).

═══════════════════════════════════════
F) VFX — SLICED INDIVIDUAL FRAMES
═══════════════════════════════════════
Separate transparent PNGs (not one collage):
- muzzle_0, muzzle_1, muzzle_2, muzzle_3
- tracer_0, tracer_1, tracer_2
- ricochet_spark_0, ricochet_spark_1, ricochet_spark_2
- powder_smoke_0, powder_smoke_1, powder_smoke_2, powder_smoke_3
- hit_impact_0, hit_impact_1, hit_impact_2
- env_explosion_0, env_explosion_1, env_explosion_2
These CAN be discrete VFX stills (burst shapes). We will sequence them in Pixi.

CONSTRAINTS
- ~80 high-quality assets; prefer quality over flooding variants
- No multi-frame character animation strips
- No black-background lineup as the only download — every gameplay sprite is isolated transparent PNG
- Preview collages allowed on the page, but downloads must be individual files in the ZIP folders above
```

---

## Co robię ja po ZIP-ie (animacja w Pixi)
- Swap `idle → aim → fire` + tween pozycji/skali/alpha (peek z cover)
- Hit/death: pose swap + fall tween / ragdoll-lite
- Runner: `run_key` + horizontal bob/cycle
- Scope/HUD: SVG podpięte pod metery
- Biomy: key-art + 2 zestawy warstw jako wzorzec parallax; reszta biomów na key-art do czasu kolejnego packa
