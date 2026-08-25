# Lovable Prompt #3 — tylko braki po pack02

Pack01 + pack02 już mamy. **Nie generuj ponownie:** idle/fire wrogów, Vance idle/fire/recoil/hit, 10 key-artów biomów, props dust_town (crate/barrel/wagon/keg/lamp/rope), HUD SVG, powerupy SVG, VFX SVG.

Silnik animuje proceduralnie — potrzebujemy **1 key pose** na brakujący stan (transparent PNG), zero multi-frame strips.

Skopiuj blok poniżej do Lovable.

---

```
Gap-fill asset pack for "Deadeye Frontier: Wanted Legends" (Pack 03 — MISSING ONLY).

ALREADY DELIVERED (do NOT regenerate):
- enemies: idle + fire for all 10 archetypes
- hero Vance: idle, fire, recoil, hit
- biome key-arts: dust town, canyon, train, ghost town, saloon, riverboat, mine, fort, night festival, oil yard
- dust_town prop layers: cover_crate, cover_barrel, cover_wagon, destructible_powder_keg, hazard_hanging_lamp, hazard_rope
- full HUD SVG kit, 8 powerup SVGs, VFX SVG frames

WE ANIMATE IN PIXI. Do not generate multi-frame animation strips (no idle_0..4). Only ONE transparent key pose per missing state.

STYLE (match pack 02 exactly)
- Western pulp comic, cel-shade, bold outline
- Palette: #E8D4A8 #8B1E1E #C4A35A #2A2F36 #1A2233 #F2E6C9 #6B7F5A
- Character canvas 512×768, size chart grunt 0.95 / heavy 1.2 / boss 1.25
- Enemies face RIGHT (same as pack 02)
- Transparent PNG, clean alpha, no black matte
- Filenames lowercase_underscores

ZIP folders:
  enemies/{archetype}/{pose}/enemy_{archetype}_{pose}_0.png
  heroes/vance/
  biomes/dust_town/layers/
  biomes/canyon/layers/

═══════════════════════════════════════
A) ENEMY MISSING KEY POSES (10 archetypes × 3)
═══════════════════════════════════════
Archetypes (same IDs as pack 02):
outlaw_grunt, bottle_bomber, shield_drifter, rooftop_sniper, runner_flanker,
hostage_taker, heavy_brute, trick_shooter, curve_duelist, miniboss_bounty

For EACH archetype export ONLY these missing poses (idle/fire already exist — skip them):
1. aim — telegraph / about to shoot, threat readable at 64px
2. hit — flinch / impact react
3. death — crumpled / falling silhouette key

EXTRA (only these):
- runner_flanker: run_key (mid-stride)
- shield_drifter: weakpoint_exposed (shield gap / weak point clearly visible)
- civilian_npc: idle + fear (SEPARATE from hostage_taker; transparent PNG, smaller scale ~0.9)

Keep costume/silhouette identity consistent with existing idle/fire of that archetype.

═══════════════════════════════════════
B) HERO — one missing pose
═══════════════════════════════════════
heroes/vance/hero_vance_scope_0.png
— Marshal Cole Vance looking through rifle scope / scoped stance. Match existing Vance art. Canvas 512×768 transparent.

═══════════════════════════════════════
C) PARALLAX LAYERS (the real gap)
═══════════════════════════════════════
Pack 02 gave props only. We still need scene layers.

1) biomes/dust_town/layers/ (transparent PNG, wide ~1920×900 or 2048×1024):
- biome_dusttown_far_sky.png
- biome_dusttown_mid_buildings.png
- biome_dusttown_near_ground.png
(Do NOT re-export crate/barrel/wagon/keg/lamp/rope.)

2) biomes/canyon/layers/ — FULL modular template (transparent PNG):
- biome_canyon_far_sky.png
- biome_canyon_mid_terrain.png
- biome_canyon_near_ground.png
- biome_canyon_cover_rock.png
- biome_canyon_cover_crate.png
- biome_canyon_cover_barrel.png
- biome_canyon_destructible_powder_keg.png
- biome_canyon_hazard_hanging_lamp.png

Layers must composite cleanly (no baked full scene in each file). Match lighting of existing canyon.jpg / dusttown.jpg key-arts.

PAGE UX
- Gallery + Download PNG per card + Download ZIP
- Checkerboard behind transparencies
- Sticky sections: Enemies / Hero / Biome layers
- Preview contact sheets OK, but ZIP must be individual files

CONSTRAINTS
- Small focused pack (~45–55 assets). Quality over volume.
- No HUD, no powerups, no VFX, no new key-arts, no turnarounds, no idle/fire duplicates.
```

---

## Po ZIP-ie
Wrzuć do `public/assets/lovable/`, daj znać — podpinam `aim/hit/death/scope` + warstwy parallax.
