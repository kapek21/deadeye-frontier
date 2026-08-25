export type AnimName = 'idle' | 'peek' | 'aim' | 'fire' | 'hit' | 'death' | 'run';

export interface AnimClip {
  name: AnimName;
  frames: number;
  fps: number;
  loop: boolean;
}

/** Frame-count contracts matching Lovable animation guidance. */
export const ANIM_CLIPS: Record<AnimName, AnimClip> = {
  idle: { name: 'idle', frames: 5, fps: 8, loop: true },
  peek: { name: 'peek', frames: 4, fps: 10, loop: false },
  aim: { name: 'aim', frames: 4, fps: 10, loop: true },
  fire: { name: 'fire', frames: 3, fps: 14, loop: false },
  hit: { name: 'hit', frames: 4, fps: 12, loop: false },
  death: { name: 'death', frames: 5, fps: 10, loop: false },
  run: { name: 'run', frames: 7, fps: 12, loop: true },
};

export const SIZE_CHART = {
  hero: 1.0,
  grunt: 0.95,
  heavy: 1.2,
  boss: 1.25,
} as const;

export interface AtlasFrameRef {
  atlas: string;
  frame: string;
}

/** Maps logical sprite keys → atlas frames. Swap when Lovable PNGs arrive. */
export const ATLAS_MAP: Record<string, AtlasFrameRef> = {
  'hero/cole': { atlas: 'heroes', frame: 'cole_idle_0' },
  'enemy/grunt': { atlas: 'enemies', frame: 'grunt_idle_0' },
  'enemy/bomber': { atlas: 'enemies', frame: 'bomber_idle_0' },
  'enemy/shield': { atlas: 'enemies', frame: 'shield_idle_0' },
  'enemy/rooftopSniper': { atlas: 'enemies', frame: 'rooftopSniper_idle_0' },
  'vfx/muzzle': { atlas: 'vfx', frame: 'muzzle_0' },
  'ui/crosshair': { atlas: 'ui', frame: 'crosshair' },
};

export function frameKey(archetype: string, anim: AnimName, i: number): string {
  return `${archetype}_${anim}_${i}`;
}
