/** Deterministic 0..1 from an integer key — no Math.random in gameplay. */
export function unit(seed: number): number {
  return ((seed * 1103515245 + 12345) >>> 0) / 0x100000000;
}

export type PeekKind = 'initial' | 'afterFire' | 'afterHit' | 'decoyHide';

function kindSalt(kind: PeekKind): number {
  switch (kind) {
    case 'initial':
      return 17;
    case 'afterFire':
      return 29;
    case 'afterHit':
      return 41;
    case 'decoyHide':
      return 53;
  }
}

/** Stable peek/hide delay (seconds) for a spawn slot — same for every player. */
export function peekDelaySec(kind: PeekKind, timingKey: number, rangeTarget: boolean): number {
  const u = unit(timingKey ^ kindSalt(kind));
  switch (kind) {
    case 'initial':
      // Wider spread so wave peeks don't all rise looking like one stack
      return rangeTarget ? 0.35 + u * 0.9 : 1.6 + u * 1.8;
    case 'afterFire':
      return rangeTarget ? 2.4 + u * 1.6 : 1.2 + u * 1.0;
    case 'afterHit':
      return 0.8 + u * 1.2;
    case 'decoyHide':
      return 1.4 + u * 1.0;
  }
}

export function timingKeyFor(waveIndex: number, spawnIndex: number): number {
  return waveIndex * 100 + spawnIndex;
}

/** Alternating horizontal recoil — deterministic per shot index. */
export function recoilKick(shotIndex: number, strengthX: number, strengthY: number): { x: number; y: number } {
  const sign = shotIndex % 2 === 0 ? 1 : -1;
  return { x: sign * strengthX, y: -strengthY };
}
