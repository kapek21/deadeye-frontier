import type { EnemyArchetype, HitResult, RankId, ScoreBreakdown } from '../types/game';
import { rankForScore } from '../data/meta';
import { ENEMIES } from '../data/enemies';

const BASE: Record<EnemyArchetype, number> = {
  grunt: 100,
  bomber: 150,
  shield: 150,
  rooftopSniper: 150,
  runner: 150,
  hostageTaker: 150,
  heavy: 200,
  trickShooter: 150,
  curveDuelist: 150,
  boss: 400,
  alien: 120,
  decoy: 0,
};

export class ScoreSystem {
  base = 0;
  precision = 0;
  tempo = 0;
  combo = 0;
  objective = 0;
  shots = 0;
  hits = 0;
  headshots = 0;
  kills = 0;
  damageTaken = 0;
  comboChain = 0;
  maxCombo = 0;
  focusMeter = 0;
  startTime = 0;
  gameTimeSec = 0;
  frenzyMul = 1;
  private comboTimer = 0;

  reset(): void {
    this.base = 0;
    this.precision = 0;
    this.tempo = 0;
    this.combo = 0;
    this.objective = 0;
    this.shots = 0;
    this.hits = 0;
    this.headshots = 0;
    this.kills = 0;
    this.damageTaken = 0;
    this.comboChain = 0;
    this.maxCombo = 0;
    this.focusMeter = 0;
    this.startTime = performance.now();
    this.gameTimeSec = 0;
    this.frenzyMul = 1;
    this.comboTimer = 0;
  }

  registerShot(): void {
    this.shots += 1;
  }

  registerDamage(amount: number): void {
    this.damageTaken += amount;
    this.comboChain = 0;
    this.comboTimer = 0;
  }

  update(dt: number, gameDt?: number): void {
    if (gameDt !== undefined) this.gameTimeSec += gameDt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.comboChain = 0;
    }
  }

  applyHit(hit: HitResult, heroComboBonus = 1): number {
    this.hits += 1;
    let gained = 0;

    if (hit.killed) {
      this.kills += 1;
      const base = hit.environmental ? 125 : (BASE[hit.archetype] ?? ENEMIES[hit.archetype]?.baseScore ?? 100);
      this.base += base;
      gained += base;

      this.comboChain += 1;
      this.maxCombo = Math.max(this.maxCombo, this.comboChain);
      this.comboTimer = 2.5;
      if (this.comboChain > 1) {
        const bonus = Math.floor(25 * (this.comboChain - 1) * heroComboBonus * this.frenzyMul);
        this.combo += bonus;
        gained += bonus;
      }
      this.focusMeter = Math.min(100, this.focusMeter + 14 + (hit.headshot ? 10 : 0));
    }

    let precision = 0;
    if (hit.headshot) {
      this.headshots += 1;
      precision += 50;
    }
    if (hit.weakPoint) precision += 40;
    if (hit.moving) precision += 60;
    if (hit.noScope) precision += 80;
    if (hit.throughCover) precision += 90;
    if (hit.doubleKill) precision += 140;

    precision = Math.floor(precision * this.frenzyMul);
    this.precision += precision;
    gained += precision;
    return gained;
  }

  applyObjective(kind: 'protected' | 'hostage' | 'priorityClear'): number {
    const map = { protected: 250, hostage: 350, priorityClear: 250 } as const;
    const v = map[kind];
    this.objective += v;
    return v;
  }

  finalize(timeParSec: number, clearTimeSec?: number): ScoreBreakdown {
    const clear = clearTimeSec ?? this.gameTimeSec;
    const ratio = clear / timeParSec;
    let fast = 0;
    if (ratio <= 0.5) fast = 1000;
    else if (ratio <= 0.7) fast = 600;
    else if (ratio <= 0.9) fast = 400;
    else if (ratio <= 1.1) fast = 200;
    this.tempo = fast;

    const noDamage = this.damageTaken <= 0;
    if (noDamage) this.tempo += 300;

    const total = this.base + this.precision + this.tempo + this.combo + this.objective;
    const accuracy = this.shots > 0 ? this.hits / this.shots : 0;
    const headshotRate = this.kills > 0 ? this.headshots / this.kills : 0;
    const rank: RankId = rankForScore(total);

    return {
      base: this.base,
      precision: this.precision,
      tempo: this.tempo,
      combo: this.combo,
      objective: this.objective,
      total,
      accuracy,
      headshotRate,
      damageTaken: this.damageTaken,
      clearTimeSec: clear,
      noDamage,
      rank,
    };
  }

  get frontierScore(): number {
    return this.base + this.precision + this.tempo + this.combo + this.objective;
  }
}
