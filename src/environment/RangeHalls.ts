/**
 * Black-Star Bureau training ranges — MIB-on-the-frontier shooting galleries.
 * Each hall is a campaign level with fixed target ports along a long perspective.
 *
 * Port coords are normalized in KEYART space (1920×912 Pack06), then mapped to
 * screen via the same cover-scale used by buildBiomeLayers.
 */

export type RangeHallId =
  | 'range-bureau'
  | 'range-saloon'
  | 'range-mine'
  | 'range-carnival'
  | 'range-vault';

/** Pack06 hall keyarts are consistently 1920×912. */
export const RANGE_KEYART_SIZE = { w: 1920, h: 912 };

export interface TargetPort {
  id: string;
  /** 0–1 of keyart width (center of port) */
  nx: number;
  /** 0–1 of keyart height (bottom of port frame / target feet) */
  ny: number;
  /** Port window height as fraction of keyart height */
  heightFrac: number;
  depth: number;
}

export interface RangeHallDef {
  id: RangeHallId;
  level: number;
  name: string;
  tagline: string;
  palette: {
    wall: number;
    floor: number;
    accent: number;
    dark: number;
    lamp: number;
  };
  ports: TargetPort[];
  /** Reaction-time multiplier (<1 = harder) */
  tempo: number;
}

/**
 * Same cover transform as placeholders.buildBiomeLayers keyart plate.
 * Returns top-left of the drawn plate + scale.
 */
export function keyartCoverTransform(
  screenW: number,
  screenH: number,
  keyW = RANGE_KEYART_SIZE.w,
  keyH = RANGE_KEYART_SIZE.h,
): { scale: number; ox: number; oy: number; dispW: number; dispH: number } {
  const scale = Math.max(screenW / keyW, screenH / keyH) * 1.02;
  const dispW = keyW * scale;
  const dispH = keyH * scale;
  return {
    scale,
    ox: (screenW - dispW) / 2,
    oy: (screenH - dispH) / 2,
    dispW,
    dispH,
  };
}

export const RANGE_HALLS: Record<RangeHallId, RangeHallDef> = {
  'range-bureau': {
    id: 'range-bureau',
    level: 1,
    name: 'Bureau Basement',
    tagline: 'Long wooden gallery. Learn: alien = fire, civilian = hold.',
    palette: {
      wall: 0x3d2a1a,
      floor: 0x6b4423,
      accent: 0xc4a35a,
      dark: 0x1a120c,
      lamp: 0xe8b86d,
    },
    tempo: 1.15,
    // Measured from pack06/ref/port_overlay_guide.png cyan boxes
    ports: [
      { id: 'p0', nx: 0.114, ny: 0.688, heightFrac: 0.336, depth: 0.72 }, // 01 left near
      { id: 'p1', nx: 0.306, ny: 0.618, heightFrac: 0.217, depth: 0.48 }, // 02 left mid
      { id: 'p2', nx: 0.499, ny: 0.572, heightFrac: 0.145, depth: 0.18 }, // 05 center far
      { id: 'p3', nx: 0.692, ny: 0.618, heightFrac: 0.217, depth: 0.48 }, // 04 right mid
      { id: 'p4', nx: 0.884, ny: 0.688, heightFrac: 0.336, depth: 0.72 }, // 03 right near
    ],
  },
  'range-saloon': {
    id: 'range-saloon',
    level: 2,
    name: 'Saloon Back Gallery',
    tagline: 'Closer ports, lantern haze, quicker peeks.',
    palette: {
      wall: 0x4a1810,
      floor: 0x5c2e1a,
      accent: 0xb91c1c,
      dark: 0x140806,
      lamp: 0xf59e0b,
    },
    tempo: 1.0,
    // Side booth openings (measured from range_saloon.jpg dark ROIs; kept inward of crop)
    ports: [
      { id: 'p0', nx: 0.12, ny: 0.7, heightFrac: 0.3, depth: 0.65 },
      { id: 'p1', nx: 0.24, ny: 0.64, heightFrac: 0.24, depth: 0.45 },
      { id: 'p2', nx: 0.33, ny: 0.58, heightFrac: 0.18, depth: 0.3 },
      { id: 'p3', nx: 0.67, ny: 0.58, heightFrac: 0.18, depth: 0.3 },
      { id: 'p4', nx: 0.76, ny: 0.64, heightFrac: 0.24, depth: 0.45 },
      { id: 'p5', nx: 0.88, ny: 0.7, heightFrac: 0.3, depth: 0.65 },
    ],
  },
  'range-mine': {
    id: 'range-mine',
    level: 3,
    name: 'Mine Tunnel Range',
    tagline: 'Narrow timber ports in the dark. Watch the decoys.',
    palette: {
      wall: 0x2a2f36,
      floor: 0x3f3a32,
      accent: 0x78716c,
      dark: 0x0c0e12,
      lamp: 0xfbbf24,
    },
    tempo: 0.88,
    // Timber alcoves + vanishing-point slot (into openings, not on pillars)
    ports: [
      { id: 'p0', nx: 0.2, ny: 0.72, heightFrac: 0.28, depth: 0.65 },
      { id: 'p1', nx: 0.28, ny: 0.58, heightFrac: 0.18, depth: 0.42 },
      { id: 'p2', nx: 0.5, ny: 0.54, heightFrac: 0.14, depth: 0.15 },
      { id: 'p3', nx: 0.72, ny: 0.58, heightFrac: 0.18, depth: 0.42 },
      { id: 'p4', nx: 0.8, ny: 0.72, heightFrac: 0.28, depth: 0.65 },
    ],
  },
  'range-carnival': {
    id: 'range-carnival',
    level: 4,
    name: 'Midnight Carnival',
    tagline: 'Sideshow booths, brass neon, chaotic doubles.',
    palette: {
      wall: 0x1a2233,
      floor: 0x3b1f2b,
      accent: 0xc4a35a,
      dark: 0x08060e,
      lamp: 0xe11d48,
    },
    tempo: 0.78,
    // Six facade windows above the counter (measured from range_carnival.jpg)
    ports: [
      { id: 'p0', nx: 0.225, ny: 0.6, heightFrac: 0.17, depth: 0.45 },
      { id: 'p1', nx: 0.333, ny: 0.59, heightFrac: 0.17, depth: 0.4 },
      { id: 'p2', nx: 0.438, ny: 0.58, heightFrac: 0.17, depth: 0.35 },
      { id: 'p3', nx: 0.567, ny: 0.58, heightFrac: 0.17, depth: 0.35 },
      { id: 'p4', nx: 0.671, ny: 0.59, heightFrac: 0.17, depth: 0.4 },
      { id: 'p5', nx: 0.767, ny: 0.6, heightFrac: 0.17, depth: 0.45 },
    ],
  },
  'range-vault': {
    id: 'range-vault',
    level: 5,
    name: 'Black Star Vault',
    tagline: 'Final exam. Mixed threats, boss at the vanishing point.',
    palette: {
      wall: 0x1c1917,
      floor: 0x292524,
      accent: 0x84cc16,
      dark: 0x050505,
      lamp: 0xa3e635,
    },
    tempo: 0.75,
    // Five gold frames on the FAR back wall (not the side recesses)
    ports: [
      { id: 'p0', nx: 0.28, ny: 0.58, heightFrac: 0.2, depth: 0.32 },
      { id: 'p1', nx: 0.38, ny: 0.56, heightFrac: 0.2, depth: 0.26 },
      { id: 'p2', nx: 0.505, ny: 0.55, heightFrac: 0.24, depth: 0.18 },
      { id: 'p3', nx: 0.62, ny: 0.56, heightFrac: 0.2, depth: 0.26 },
      { id: 'p4', nx: 0.72, ny: 0.58, heightFrac: 0.2, depth: 0.32 },
    ],
  },
};

export const RANGE_HALL_LIST = Object.values(RANGE_HALLS).sort((a, b) => a.level - b.level);

export function isRangeHall(biomeId: string): biomeId is RangeHallId {
  return biomeId in RANGE_HALLS;
}

export function getRangeHall(biomeId: string): RangeHallDef | null {
  return isRangeHall(biomeId) ? RANGE_HALLS[biomeId] : null;
}

export function layoutForPort(
  hall: RangeHallDef,
  portIndex: number,
  width: number,
  height: number,
): { x: number; y: number; depth: number; displayHeight: number; portId: string } {
  const port = hall.ports[portIndex % hall.ports.length];
  const t = keyartCoverTransform(width, height);
  // Fit character inside the dark port (sprites include a wood lip ~8–12%)
  const displayHeight = port.heightFrac * t.dispH * 0.88;
  return {
    x: t.ox + port.nx * t.dispW,
    y: t.oy + port.ny * t.dispH,
    depth: port.depth,
    displayHeight,
    portId: port.id,
  };
}
