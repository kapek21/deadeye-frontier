import { describe, expect, it } from 'vitest';
import { peekDelaySec, recoilKick, timingKeyFor, unit } from './deterministic-timing';

describe('deterministic timing', () => {
  it('unit is stable for the same seed', () => {
    expect(unit(42)).toBe(unit(42));
    expect(unit(42)).not.toBe(unit(43));
  });

  it('peek delays are stable per spawn slot', () => {
    const key = timingKeyFor(1, 2);
    const a = peekDelaySec('initial', key, false);
    const b = peekDelaySec('initial', key, false);
    expect(a).toBe(b);
    expect(peekDelaySec('initial', timingKeyFor(1, 3), false)).not.toBe(a);
  });

  it('recoil alternates sign', () => {
    expect(recoilKick(0, 10, 8).x).toBe(10);
    expect(recoilKick(1, 10, 8).x).toBe(-10);
  });
});
