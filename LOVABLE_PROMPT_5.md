# Lovable Prompt #5 — Cover Slot Peeks (Western Sniper diorama)

Packi 01–04 mamy. W grze full-body na środku ulicy nadal wygląda jak naklejka.

**Cel packa 05:** postacie **wyrastające z coveru** w stałych slotach Dust Town — jak Western Sniper (peek z ganek / balkon / beczka / okno), to samo światło i perspektywa co `dusttown` keyart.

**Nie regeneruj:** HUD, powerupy, VFX, pełnych key-artów innych biomów, full-body idle ze środka ulicy z pack04.

Skopiuj blok poniżej do Lovable.

---

```
Cover-slot peek pack for "Deadeye Frontier: Wanted Legends" (Pack 05 — Dust Town ONLY).

PROBLEM
Full-body enemies standing in the middle of the painted street look pasted on.
We need Western Sniper style: bandits PEEK FROM COVER in fixed diorama slots — head/shoulders/weapon rising from porch posts, balconies, barrels, windows — painted to match the existing Dust Town keyart.

REFERENCE (must match)
- Existing Dust Town keyart: golden-hour Main Street, one-point perspective down the dirt road, wooden false-front buildings, boardwalks, water tower on the RIGHT, warm orange–amber wash, long shadows, dust haze.
- Player snipes from "south" looking NORTH up the street (camera faces into the vanishing point).
- Light: sun UPPER-LEFT → warm rim on left edges, cooler shadow under eaves.

ALREADY DELIVERED — do NOT regenerate:
- Full HUD / powerups / VFX
- Pack04 full-body idle/aim/fire standing poses (fallback only)
- Other biome keyarts

WE ANIMATE IN PIXI. One transparent PNG key pose per file. No multi-frame strips. No turnarounds. ZIP = individual files in folders below.

═══════════════════════════════════════
STYLE LOCK
═══════════════════════════════════════
- Same paint language as Dust Town keyart (painterly / soft edge — NOT thick cel ink outlines)
- Soft contact: body partially OCCLUDED by cover; cover lip readable
- Characters share street color grade (orange wash). No neon. No modern weapons/optics.
- Transparent PNG, clean alpha, no black matte, no baked full street behind the character
- Canvas: 512×768 (character+cover fragment). Keep feet/cover base near BOTTOM of canvas so we can anchor to slot Y.
- Facing: toward camera / slightly toward street center (readable from sniper view)
- Silhouette readable at ~64px width
- Filenames: lowercase_underscores

ZIP root:
  pack05/slots/          ← cover plate fragments (optional but preferred)
  pack05/enemies/{archetype}/{slot_id}/
  pack05/civilian/
  pack05/ref/            ← optional contact sheets

═══════════════════════════════════════
A) SLOT MAP (Dust Town) — FIXED IDS
═══════════════════════════════════════
Design every pose for these slot_ids (use exact names):

1. porch_left
   — Left boardwalk / porch post. Peek from behind a wooden pillar. Mid-near scale.

2. porch_right
   — Right boardwalk / porch post (water-tower side). Peek from pillar / porch edge.

3. balcony_left
   — Upper floor left balcony railing. Smaller scale (farther / higher). Torso + hat over rail.

4. balcony_right
   — Upper floor right balcony near water tower. Smaller scale. Torso over rail.

5. window_mid
   — Mid-distance false-front window. Head + gun in dark window frame. Compact.

6. barrel_near
   — Near street: peek from behind a wooden barrel / crate cluster at boardwalk edge (NOT center of road). Lower stance.

7. alley_left
   — Shadowed gap between left buildings. Half-body emerging from darkness.

8. wagon_right
   — Peek from behind a wagon / cart on the right near side. Cover reads as wagon wood.

Do NOT place anyone standing in the open center of the dirt road.

═══════════════════════════════════════
B) SLOT COVER FRAGMENTS (optional but high value)
═══════════════════════════════════════
pack05/slots/
For each slot_id export ONE transparent cover fragment used as occlusion plate:
- slot_porch_left.png
- slot_porch_right.png
- slot_balcony_left.png
- slot_balcony_right.png
- slot_window_mid.png
- slot_barrel_near.png
- slot_alley_left.png
- slot_wagon_right.png

Each fragment: ONLY the local cover piece (post/rail/barrel/window frame/wagon corner), painted to match keyart wood, ~512×768 or 768×768, transparent elsewhere.
These must line up with the character peeks for that slot.

═══════════════════════════════════════
C) ENEMIES — peek + aim per slot (priority set)
═══════════════════════════════════════
Archetypes (same IDs as before):
outlaw_grunt, bottle_bomber, shield_drifter, rooftop_sniper, runner_flanker,
hostage_taker, heavy_brute, trick_shooter, curve_duelist, miniboss_bounty

PRIORITY PRODUCTION (do these first — enough for a vertical slice):
A) outlaw_grunt — ALL 8 slots × poses peek + aim  → 16 files
B) bottle_bomber — slots: porch_left, porch_right, barrel_near, wagon_right × peek + aim
C) rooftop_sniper — slots: balcony_left, balcony_right, window_mid × peek + aim
D) shield_drifter — slots: porch_left, barrel_near, alley_left × peek + aim
E) hostage_taker — slots: porch_right, window_mid × peek + aim
   + civilian_npc fear peek for porch_right + window_mid (SEPARATE files)

For EACH required (archetype, slot) export:
  pack05/enemies/{archetype}/{slot_id}/enemy_{archetype}_{slot_id}_peek.png
  pack05/enemies/{archetype}/{slot_id}/enemy_{archetype}_{slot_id}_aim.png

Pose rules:
- peek = head/shoulders rising, threat not fully committed, cover still hides torso
- aim = weapon toward camera plane, telegraph readable, still anchored to SAME cover
- Keep costume identity consistent with pack04 (hat/bandana/molotov/shield etc.)
- Include a soft baked shadow where body meets cover lip

IF TIME REMAINS (secondary):
- heavy_brute: porch_left, alley_left
- runner_flanker: alley_left, wagon_right (+ one run_key peek into alley)
- trick_shooter / curve_duelist / miniboss_bounty: porch_right, window_mid, balcony_right

═══════════════════════════════════════
D) ONE EMPTY STAGE PLATE (important)
═══════════════════════════════════════
pack05/ref/biome_dusttown_empty_stage.jpg
- Same composition as current Dust Town keyart (1920×900)
- EMPTY street — no characters
- Keep porch posts, balconies, water tower, boardwalks
- Slightly clearer “standing line” on boardwalks for slot alignment
- Warm golden hour match

Also export pack05/ref/slot_overlay_guide.png:
- Semi-transparent numbered markers 1–8 on the empty stage showing where each slot_id sits (for our engine wiring). Not used in-game — guide only.

═══════════════════════════════════════
E) DO NOT SHIP
═══════════════════════════════════════
- Full-body standing-in-road poses
- Modern optics / red-dot / holo sights
- Multi-frame animation strips
- HUD, powerups, VFX
- Other biomes

PAGE UX
- Sticky sections: Empty stage / Slot covers / Grunt (all slots) / Bomber / Sniper / Shield / Hostage / Secondary
- Checkerboard behind transparencies
- Preview: each peek composited ON TOP of empty_stage at approximate slot position (contact sheet OK)
- Download PNG per card + Download ZIP preserving pack05/ tree

CONSTRAINTS
- Focused pack: ~55–75 files if priority set only; up to ~110 if secondary included.
- Quality > volume. Grunt×8 slots is the must-ship core.
- Transparent peeks must NOT include the whole street — only character + local cover.
```

---

## Po ZIP-ie
1. Wrzuć do `public/assets/lovable/pack05/`
2. Daj znać — podpinam **cover slots w kodzie** (Dust Town) pod te `slot_id`
