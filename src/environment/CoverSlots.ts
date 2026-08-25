import type { CoverSlotId, EnemyArchetype } from '../types/game';

export type { CoverSlotId };

export const COVER_SLOT_IDS: CoverSlotId[] = [
  'porch_left',
  'porch_right',
  'balcony_left',
  'balcony_right',
  'window_mid',
  'barrel_near',
  'alley_left',
  'wagon_right',
];

/** Normalized placement on the empty-stage keyart (anchor = cover base). */
export interface CoverSlotLayout {
  id: CoverSlotId;
  /** 0–1 of screen width */
  nx: number;
  /** 0–1 of screen height (cover / boot line) */
  ny: number;
  /** Display height as fraction of screen height */
  heightFrac: number;
  /** Sort / parallax depth (0 far … 1 near) */
  depth: number;
}

/**
 * Calibrated against pack05/ref/biome_dusttown_empty_stage.jpg
 * (player looks north up Main Street).
 */
export const COVER_SLOTS: Record<CoverSlotId, CoverSlotLayout> = {
  porch_left: { id: 'porch_left', nx: 0.13, ny: 0.64, heightFrac: 0.42, depth: 0.55 },
  porch_right: { id: 'porch_right', nx: 0.86, ny: 0.62, heightFrac: 0.4, depth: 0.52 },
  balcony_left: { id: 'balcony_left', nx: 0.2, ny: 0.36, heightFrac: 0.28, depth: 0.22 },
  balcony_right: { id: 'balcony_right', nx: 0.78, ny: 0.34, heightFrac: 0.28, depth: 0.2 },
  window_mid: { id: 'window_mid', nx: 0.38, ny: 0.4, heightFrac: 0.26, depth: 0.28 },
  barrel_near: { id: 'barrel_near', nx: 0.24, ny: 0.82, heightFrac: 0.48, depth: 0.78 },
  alley_left: { id: 'alley_left', nx: 0.3, ny: 0.58, heightFrac: 0.36, depth: 0.48 },
  wagon_right: { id: 'wagon_right', nx: 0.7, ny: 0.76, heightFrac: 0.46, depth: 0.72 },
};

/** Slots that shipped peek+aim for each archetype in Pack 05. */
export const ARCHETYPE_COVER_SLOTS: Record<EnemyArchetype, CoverSlotId[]> = {
  grunt: [...COVER_SLOT_IDS],
  bomber: ['porch_left', 'porch_right', 'barrel_near', 'wagon_right'],
  shield: ['porch_left', 'barrel_near', 'alley_left'],
  rooftopSniper: ['balcony_left', 'balcony_right', 'window_mid'],
  runner: ['alley_left', 'wagon_right'],
  hostageTaker: ['porch_right', 'window_mid'],
  heavy: ['alley_left', 'wagon_right'],
  trickShooter: ['balcony_left', 'balcony_right', 'porch_right'],
  curveDuelist: ['porch_left', 'alley_left', 'wagon_right'],
  boss: ['balcony_right', 'window_mid', 'wagon_right'],
  alien: [],
  decoy: [],
};

/** Map legacy numeric wave slots → cover ids (Dust Town). */
export const NUMERIC_TO_COVER: CoverSlotId[] = [
  'porch_left',
  'barrel_near',
  'alley_left',
  'window_mid',
  'balcony_left',
  'porch_right',
  'wagon_right',
  'balcony_right',
];

export function resolveCoverSlot(
  archetype: EnemyArchetype,
  requested?: CoverSlotId | null,
  numericSlot?: number,
): CoverSlotId {
  const available = ARCHETYPE_COVER_SLOTS[archetype];
  if (requested && available.includes(requested)) return requested;
  if (requested) {
    // Prefer same "side" fallbacks
    const side = requested.includes('left')
      ? available.find((s) => s.includes('left'))
      : requested.includes('right')
        ? available.find((s) => s.includes('right'))
        : undefined;
    if (side) return side;
  }
  if (numericSlot != null) {
    const mapped = NUMERIC_TO_COVER[numericSlot % NUMERIC_TO_COVER.length];
    if (available.includes(mapped)) return mapped;
  }
  return available[0] ?? 'porch_left';
}

export function layoutForSlot(
  slot: CoverSlotId,
  width: number,
  height: number,
): { x: number; y: number; depth: number; displayHeight: number } {
  const L = COVER_SLOTS[slot];
  return {
    x: width * L.nx,
    y: height * L.ny,
    depth: L.depth,
    displayHeight: height * L.heightFrac,
  };
}
