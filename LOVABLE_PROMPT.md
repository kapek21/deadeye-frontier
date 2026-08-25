# Lovable Prompt — Deadeye Frontier Asset Style Bible

Skopiuj cały blok poniżej do Lovable jako jeden prompt. Cel: **Asset Style Bible + showcase page** z eksporterem PNG — nie gra. Assety potem importujemy do PixiJS (atlasy + animacje).

---

```
Build a single-page Asset Style Bible & export gallery for a western pulp arcade game called "Deadeye Frontier: Wanted Legends".

PURPOSE
This is NOT a playable game. It is a design system + asset pack showcase that art-directs every visual asset we will later render and animate in PixiJS. Output a polished dark-wood / sun-bleached western pulp UI with strong comic exaggeration, cinematic hero moments, and crystal-clear silhouette readability for enemies.

ART DIRECTION
- Tone: stylized western pulp comic, lightly cinematic and heroic, exaggerated silhouettes, NOT photoreal, NOT generic brown dusty realism.
- Palette CSS variables: sun-bleached sand #E8D4A8, dried blood crimson #8B1E1E, brass #C4A35A, gun-metal #2A2F36, night indigo #1A2233, powder flash #F2E6C9, sage #6B7F5A. Avoid purple gradients, neon glow, and cream-terracotta AI clichés.
- Typography: display = condensed western slab/serif for titles (e.g. "Wanted" poster energy); UI = readable condensed sans for HUD labels. No Inter/Roboto/Arial.
- Backgrounds: parchment grain, wanted-poster paper, subtle dust/smoke — never flat single color.
- Composition: one clear composition per section; no dashboard clutter; no floating badge stickers on heroes.

DELIVERABLES ON ONE PAGE (sections with download/export buttons where possible)

1) Brand lockup
- Logo wordmark "DEADEYE FRONTIER" + subtitle "Wanted Legends"
- Favicon / app icon variants (square, round)

2) Hero character turnaround sheets (front / 3-4 / side / back) + expression + weapon pose
Export each as transparent PNG sprite candidate, ~1024px tall, clean outlines, flat+cel shading suitable for sprite animation.
Characters:
- Marshal Cole Vance — classic sharpshooter, steady, badge, long coat
- Ada "Longglass" Mercer — scout, lean, scope goggles, faster silhouette
- Father Flint — heavy, broad, armored vest, slower mass
- Nia Red Creek — aggressive, compact, high-energy stance

3) Enemy archetype sheet (readable at small size; unique costume + prop)
Each enemy needs: idle pose, peek-from-cover pose, telegraph/aim pose, hit/react pose. Transparent PNG.
- Outlaw Grunt
- Bottle Bomber (molotov/dynamite readable silhouette)
- Shield Drifter (door/barrel/metal plate cover)
- Rooftop Sniper (high perch silhouette)
- Runner / Flanker
- Hostage Taker (+ civilian NPC)
- Heavy Brute
- Trick Shooter
- Curve Duelist
- Mini-boss Bounty Target (poster-worthy)

4) Weapon & VFX kit
- Rifle, revolver, shotgun silhouettes
- Scope overlay rings (2–3 variants)
- Muzzle flash frames (3–4), tracer/bullet trail, ricochet spark, powder smoke
- Power-up icons (32/64/128): Deadeye Focus, Piercing Round, Marked Targets, Quick Reload, Ricochet Coin, Shock Flask, Lucky Charm, Bounty Frenzy

5) Environment modular kit for diorama layers (export as separate PNGs for parallax)
Biomes (one hero key-art strip + modular pieces each):
- Dust Town Main Street (balconies, windows, wagons, crates)
- Saloon Riot Interior
- Canyon Pass Ambush
- Moving Train Assault
- Riverboat Siege
- Mine Entrance Standoff
- Abandoned Fort Defense
- Night Festival Raid
- Desert Oil Yard
- Ghost Town Finale
Pieces: far sky, mid buildings, near props, cover crates/barrels, destructible props, hazard props (powder keg, hanging lamp, rope).

6) UI / HUD kit (export SVG preferred + PNG)
- Crosshair + scoped reticle
- Health, ammo/reload, combo/focus meter, active power-up, score, timer, objective tracker
- End-mission results panel + rank badges: Bronze Deputy, Silver Tracker, Golden Marshal, Legendary Bounty Hunter, Deadeye Immortal
- Wanted poster frames for contracts/leaderboards

7) Animation-ready guidance panel (text on page)
Document for each character/enemy the expected frame sets we will animate later:
idle (4–6), peek (3–4), aim/telegraph (3–4), fire (2–3), hit (3–4), death (4–6), run (6–8 for Runner/Advance mode).
Keep proportions consistent across cast so they share a skeleton-like size chart (hero ~1.0, grunt ~0.95, heavy ~1.2).

PAGE UX
- Sticky section nav
- Filter chips: Heroes / Enemies / VFX / Biomes / HUD
- "Download PNG" on each asset card; "Download all as ZIP" if feasible
- Show checkerboard behind transparent assets
- Include a Size Chart strip comparing all characters at the same scale

CONSTRAINTS
- Assets must be game-production oriented: clean edges, limited palette, high contrast silhouettes, no tiny unreadable detail.
- Prefer consistent outline weight and cel shading so we can atlas and animate in PixiJS.
- Do not build gameplay, physics, or fake game canvas — only the style bible + asset gallery.
```

## Po eksporcie z Lovable

Wrzuć PNG/SVG do `public/assets/lovable/` według:
- `heroes/`
- `enemies/`
- `vfx/`
- `ui/`
- `biomes/<biome-id>/`

Następnie uruchom atlas pipeline (patrz `scripts/build-atlases.mjs`) albo podmień placeholdery w `src/assets/`.
