/**
 * Black-Star Bureau training ranges — MIB-on-the-frontier shooting galleries.
 * Port coords are normalized in KEYART space (Pack06 halls are 1920×900),
 * then mapped with the same cover-scale used by buildRangeHallLayers.
 */

export type RangeHallId =
  | 'range-bureau'
  | 'range-saloon'
  | 'range-mine'
  | 'range-carnival'
  | 'range-vault';

/** Pack06 hall keyarts are 1920×900 JPG. */
export const RANGE_KEYART_SIZE = { w: 1920, h: 900 };

export interface TargetPort {
  id: string;
  /** 0–1 of keyart width (center of port) */
  nx: number;
  /** 0–1 of keyart height (bottom of port frame / target feet) */
  ny: number;
  /** Port window height as fraction of keyart height */
  heightFrac: number;
  /** Optional width as fraction of keyart width (else derived from height). */
  widthFrac?: number;
  depth: number;
  /** Clip silhouette — carnival arches read better as ellipses. */
  shape?: 'round' | 'ellipse';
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
 * Must match buildRangeHallLayers keyart plate placement exactly.
 */
export function keyartCoverTransform(
  screenW: number,
  screenH: number,
  keyW = RANGE_KEYART_SIZE.w,
  keyH = RANGE_KEYART_SIZE.h,
): { scale: number; ox: number; oy: number; dispW: number; dispH: number } {
  // Fit WIDTH (not cover). Pack06 halls are ~2.13:1 with ports on the L/R edges;
  // cover-crop on 16:9 viewports was cutting those ports off-screen.
  const scale = screenW / keyW;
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
    tagline: 'Long wooden gallery. Alien = fire, prop = hold.',
    palette: {
      wall: 0x3d2a1a,
      floor: 0x6b4423,
      accent: 0xc4a35a,
      dark: 0x1a120c,
      lamp: 0xe8b86d,
    },
    tempo: 1.15,
    // Dark octagon interiors remesured on empty bureau keyart
    ports: [
      { id: 'p0', nx: 0.174, ny: 0.57, heightFrac: 0.228, widthFrac: 0.07, depth: 0.72, shape: 'round' },
      { id: 'p1', nx: 0.301, ny: 0.532, heightFrac: 0.14, widthFrac: 0.055, depth: 0.48, shape: 'round' },
      { id: 'p2', nx: 0.5, ny: 0.52, heightFrac: 0.11, widthFrac: 0.065, depth: 0.18, shape: 'round' },
      { id: 'p3', nx: 0.699, ny: 0.532, heightFrac: 0.14, widthFrac: 0.055, depth: 0.48, shape: 'round' },
      { id: 'p4', nx: 0.826, ny: 0.568, heightFrac: 0.221, widthFrac: 0.07, depth: 0.72, shape: 'round' },
    ],
  },
  'range-saloon': {
    id: 'range-saloon',
    level: 2,
    name: 'Saloon Back Gallery',
    tagline: 'Brass booth windows. Bottles & jugs as bystanders.',
    palette: {
      wall: 0x4a1810,
      floor: 0x5c2e1a,
      accent: 0xb91c1c,
      dark: 0x140806,
      lamp: 0xf59e0b,
    },
    tempo: 1.0,
    // Dark booth voids (near slightly inset for cover crop)
    ports: [
      { id: 'p0', nx: 0.105, ny: 0.63, heightFrac: 0.32, widthFrac: 0.075, depth: 0.65, shape: 'round' },
      { id: 'p1', nx: 0.253, ny: 0.59, heightFrac: 0.2, widthFrac: 0.055, depth: 0.45, shape: 'round' },
      { id: 'p2', nx: 0.33, ny: 0.555, heightFrac: 0.13, widthFrac: 0.048, depth: 0.3, shape: 'round' },
      { id: 'p3', nx: 0.67, ny: 0.555, heightFrac: 0.13, widthFrac: 0.048, depth: 0.3, shape: 'round' },
      { id: 'p4', nx: 0.75, ny: 0.59, heightFrac: 0.2, widthFrac: 0.055, depth: 0.45, shape: 'round' },
      { id: 'p5', nx: 0.895, ny: 0.63, heightFrac: 0.32, widthFrac: 0.075, depth: 0.65, shape: 'round' },
    ],
  },
  'range-mine': {
    id: 'range-mine',
    level: 3,
    name: 'Mine Tunnel Range',
    tagline: 'Timber stands down the tunnel. Watch the cans.',
    palette: {
      wall: 0x2a2f36,
      floor: 0x3f3a32,
      accent: 0x78716c,
      dark: 0x0c0e12,
      lamp: 0xfbbf24,
    },
    tempo: 0.88,
    ports: [
      { id: 'p0', nx: 0.1, ny: 0.596, heightFrac: 0.258, widthFrac: 0.07, depth: 0.7, shape: 'round' },
      { id: 'p1', nx: 0.437, ny: 0.526, heightFrac: 0.1, widthFrac: 0.045, depth: 0.42, shape: 'round' },
      { id: 'p2', nx: 0.511, ny: 0.517, heightFrac: 0.08, widthFrac: 0.04, depth: 0.15, shape: 'round' },
      { id: 'p3', nx: 0.59, ny: 0.524, heightFrac: 0.1, widthFrac: 0.045, depth: 0.42, shape: 'round' },
      { id: 'p4', nx: 0.9, ny: 0.597, heightFrac: 0.258, widthFrac: 0.07, depth: 0.7, shape: 'round' },
    ],
  },
  'range-carnival': {
    id: 'range-carnival',
    level: 4,
    name: 'Midnight Carnival',
    tagline: 'Six sideshow alcoves. Balloons look like xenos.',
    palette: {
      wall: 0x1a2233,
      floor: 0x3b1f2b,
      accent: 0xc4a35a,
      dark: 0x08060e,
      lamp: 0xe11d48,
    },
    tempo: 0.78,
    // Arch dark voids — ellipse clip matches painted openings
    ports: [
      { id: 'p0', nx: 0.304, ny: 0.62, heightFrac: 0.155, widthFrac: 0.052, depth: 0.45, shape: 'ellipse' },
      { id: 'p1', nx: 0.383, ny: 0.62, heightFrac: 0.155, widthFrac: 0.055, depth: 0.4, shape: 'ellipse' },
      { id: 'p2', nx: 0.459, ny: 0.618, heightFrac: 0.15, widthFrac: 0.054, depth: 0.35, shape: 'ellipse' },
      { id: 'p3', nx: 0.538, ny: 0.618, heightFrac: 0.15, widthFrac: 0.054, depth: 0.35, shape: 'ellipse' },
      { id: 'p4', nx: 0.617, ny: 0.62, heightFrac: 0.155, widthFrac: 0.055, depth: 0.4, shape: 'ellipse' },
      { id: 'p5', nx: 0.694, ny: 0.62, heightFrac: 0.155, widthFrac: 0.055, depth: 0.45, shape: 'ellipse' },
    ],
  },
  'range-vault': {
    id: 'range-vault',
    level: 5,
    name: 'Black Star Vault',
    tagline: 'Octagon ports + boss in the far frame.',
    palette: {
      wall: 0x1c1917,
      floor: 0x292524,
      accent: 0x84cc16,
      dark: 0x050505,
      lamp: 0xa3e635,
    },
    tempo: 0.75,
    ports: [
      { id: 'p0', nx: 0.128, ny: 0.529, heightFrac: 0.2, widthFrac: 0.055, depth: 0.55, shape: 'round' },
      { id: 'p1', nx: 0.266, ny: 0.506, heightFrac: 0.12, widthFrac: 0.05, depth: 0.35, shape: 'round' },
      { id: 'p2', nx: 0.5, ny: 0.51, heightFrac: 0.14, widthFrac: 0.07, depth: 0.18, shape: 'round' },
      { id: 'p3', nx: 0.722, ny: 0.506, heightFrac: 0.12, widthFrac: 0.05, depth: 0.35, shape: 'round' },
      { id: 'p4', nx: 0.871, ny: 0.528, heightFrac: 0.2, widthFrac: 0.055, depth: 0.55, shape: 'round' },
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
): {
  x: number;
  y: number;
  depth: number;
  displayHeight: number;
  portId: string;
  portW: number;
  portH: number;
  shape: 'round' | 'ellipse';
} {
  const port = hall.ports[portIndex % hall.ports.length]!;
  const t = keyartCoverTransform(width, height);
  const portH = port.heightFrac * t.dispH;
  const portW = (port.widthFrac ?? port.heightFrac * 0.58) * t.dispW;
  // Fill the opening tightly (Pack06 targets are 512×768)
  const spriteAspect = 512 / 768;
  const displayHeight = Math.min(portH * 0.97, (portW * 0.96) / spriteAspect);
  return {
    x: t.ox + port.nx * t.dispW,
    y: t.oy + port.ny * t.dispH,
    depth: port.depth,
    displayHeight,
    portId: port.id,
    portW,
    portH,
    shape: port.shape ?? 'round',
  };
}

/** Local-space port rect relative to feet at (0,0) — for clipping peeks into the hole. */
export function portLocalBounds(
  hall: RangeHallDef,
  portIndex: number,
  width: number,
  height: number,
): { x: number; y: number; w: number; h: number; shape: 'round' | 'ellipse' } {
  const layout = layoutForPort(hall, portIndex, width, height);
  return {
    x: -layout.portW * 0.5,
    y: -layout.portH * 0.98,
    w: layout.portW,
    h: layout.portH,
    shape: layout.shape,
  };
}
