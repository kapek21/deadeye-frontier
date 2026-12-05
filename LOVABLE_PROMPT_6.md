# Lovable Prompt #6 — Black Star Bureau Training Ranges (MIB Western)

Pivot od Dust Town cover peeks. Nowa gra = **sale ćwiczebne** jak Men in Black na Dzikim Zachodzie: długa perspektywa, stałe porty/ekrany, cele wyskakują w ramach.

**Cel Pack 06:** 5 sal (poziomy) + cele **alien / gallery props** w portach.

> Bystandery to **NIE ludzie** — dzban, balon, butelka, puszka (jak propsy na strzelnicy).

Skopiuj blok poniżej do Lovable.

---

```
Training-range pack for "Deadeye Frontier: Wanted Legends" (Pack 06 — Black Star Bureau).

CONCEPT
Men-in-Black shooting exams on the frontier. Player stands at the SOUTH end of a LONG gallery looking NORTH into a vanishing point. Targets APPEAR INSIDE fixed wooden/brass PORT FRAMES (like pop-up screens / mechanical booths). Not standing free on a street.

RULES OF THE WORLD
- Shoot ALIEN targets (green western-xeno outlaws)
- Do NOT shoot BYSTANDER PROPS (clay jug, balloon, bottle, tin can — NEVER people / settlers / kids)
- Ports are empty until a target peeks, then aim

STYLE LOCK
- Painterly western + slight pulp sci-fi (brass, timber, oil lamps) — NOT neon cyberpunk
- Same warm paint language as previous Deadeye packs
- Transparent PNG for targets; hall keyarts as JPG 1920×900
- One-point perspective down the hall (long corridor / gallery)
- Target canvas 512×768; base near BOTTOM; face camera
- Clean alpha, no baked full hall behind the object/character
- Filenames: lowercase_underscores

ZIP root:
  pack06/halls/
  pack06/targets/alien/
  pack06/targets/decoy/
  pack06/ref/

═══════════════════════════════════════
A) FIVE HALL KEYARTS (empty — no characters)
═══════════════════════════════════════
Each: 1920×900 JPG, EMPTY ports (dark openings ready for sprites), long perspective.

1) pack06/halls/range_bureau.jpg
   — Level 1 "Bureau Basement"
   — Long underground wooden shooting gallery, oil lamps, brass rails
   — 5 empty port frames along the walls / mid distance
   — Warm brown / amber

2) pack06/halls/range_saloon.jpg
   — Level 2 "Saloon Back Gallery"
   — Converted saloon backroom range, red lanterns, closer booths
   — Warmer crimson wood, haze

3) pack06/halls/range_mine.jpg
   — Level 3 "Mine Tunnel Range"
   — Timber-propped mine tunnel gallery, dark rock, yellow safety lamps
   — Narrower ports, deeper vanishing point

4) pack06/halls/range_carnival.jpg
   — Level 4 "Midnight Carnival"
   — Weird western sideshow range at night, striped booths, brass "neon" signs
   — 6 booth ports, playful but ominous

5) pack06/halls/range_vault.jpg
   — Level 5 "Black Star Vault"
   — Final underground vault range, dark stone + acid-green accent lamps
   — Center far port larger (boss stage), 5 ports total

Also:
  pack06/ref/port_overlay_guide.png — numbered port markers on bureau hall (dev only)

═══════════════════════════════════════
B) TARGETS — alien + prop bystanders (peek + aim)
═══════════════════════════════════════
Hostile (shoot):
  pack06/targets/alien/xeno_outlaw_peek.png
  pack06/targets/alien/xeno_outlaw_aim.png
  pack06/targets/alien/xeno_brute_peek.png   (bigger, for vault boss-adjacent)
  pack06/targets/alien/xeno_brute_aim.png

Bystander props (do NOT shoot — NEVER humans):
  pack06/targets/decoy/prop_jug_peek.png
  pack06/targets/decoy/prop_jug_aim.png
  pack06/targets/decoy/prop_balloon_peek.png
  pack06/targets/decoy/prop_balloon_aim.png
  pack06/targets/decoy/prop_bottle_peek.png
  pack06/targets/decoy/prop_bottle_aim.png
  pack06/targets/decoy/prop_can_peek.png
  pack06/targets/decoy/prop_can_aim.png

Pose rules:
- peek = rising into the dark port frame (partial reveal)
- aim = more committed / fully visible in the port
- Alien: green/olive skin, western hat or bandolier — readable as NON-HUMAN at 64px; aim shows weapon/claw
- Props: western gallery props only — clay jug, red balloon on string, green bottle, tin can
- Prop "aim" = same object nudged slightly higher / more centered (still a prop, not a person)
- Soft contact shadow at port lip
- Transparent; designed to sit INSIDE a dark rectangular port
- NO human faces, settlers, kids, or silhouettes that look like people

═══════════════════════════════════════
C) DO NOT SHIP
═══════════════════════════════════════
- Human civilians / settlers / kids as decoys
- Full Dust Town street scenes
- Modern optics / red-dot sights
- Multi-frame animation strips
- HUD / VFX
- Free-standing characters in the open hallway center

PAGE UX
Build a simple asset gallery page: show each hall keyart + each target PNG on a dark port-frame mock.
Export button / download for ZIP: deadeye_frontier_pack06_ranges.zip
```

---

## Poziomy w grze (już podpięte)

| Lv | ID | Sala | Tempo |
|----|-----|------|-------|
| 1 | `range-bureau` | Bureau Basement | wolne, tutorial dyskryminacji |
| 2 | `range-saloon` | Saloon Back Gallery | bliżej, szybciej |
| 3 | `range-mine` | Mine Tunnel | ciemniej, dalekie cele |
| 4 | `range-carnival` | Midnight Carnival | chaos, duble |
| 5 | `range-vault` | Black Star Vault | finał + boss |

Ścieżki keyartów w silniku:
`public/assets/lovable/pack06/halls/range_{bureau,saloon,mine,carnival,vault}.jpg`
