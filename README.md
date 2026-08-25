# Deadeye Frontier: Wanted Legends

Arcade precision shooter (Western Sniper–inspired) — TypeScript + Vite + PixiJS v8 + React.

## Quick start

```bash
npm install
npm run dev
```

## Lovable art

1. Open [LOVABLE_PROMPT.md](./LOVABLE_PROMPT.md) and paste the prompt into Lovable.
2. Export PNGs/SVGs into `public/assets/lovable/{heroes,enemies,vfx,ui,biomes}/`.
3. Run `npm run atlases` to refresh `src/assets/atlas-manifest.json`.
4. Until then, the game renders procedural pulp placeholders (`src/assets/placeholders.ts`) and animates via frame contracts in `src/assets/animations.ts`.

## Controls

| Input | Action |
|-------|--------|
| Mouse | Aim |
| LMB | Fire |
| RMB / Space | Scope |
| R | Reload |
| E | Activate power-up |
| Q | Prime ricochet (curve missions) |
| A / D | Cover move (Shooter Advance) |

## Architecture

See `src/game`, `src/player`, `src/enemies`, `src/modes` (Sniper Diorama + Shooter Advance), `src/meta`.

Vertical slice: **Dust Town Sweep** / **Powder Priority**. Full mission list includes saloon, canyon hostage, fort defense, train bounty, curve puzzle, street advance, ghost finale.
