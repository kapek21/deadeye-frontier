import type { EnemyConfig, MissionConfig } from '../types/game';

export class DifficultyScaler {
  constructor(private config: MissionConfig) {}

  /** >1 = slower enemies (more telegraph). Dust Town gets a teaching buffer. */
  reactionMul(): number {
    if (this.config.id === 'dust-town-eliminate') return 1.2;
    if (this.config.id === 'dust-town-priority') return 1.1;
    if (this.config.id === 'dust-advance') return 1.05;

    const order = [
      'range-01-bureau',
      'range-02-saloon',
      'range-03-mine',
      'range-04-carnival',
      'range-05-vault',
      'dust-town-eliminate',
      'dust-town-priority',
      'saloon-eliminate',
      'canyon-hostage',
      'fort-defense',
      'train-moving',
      'curve-puzzle',
      'dust-advance',
      'ghost-finale',
    ];
    const idx = Math.max(0, order.indexOf(this.config.id));
    return 1 - Math.min(0.3, Math.max(0, idx - 1) * 0.04);
  }

  scaleEnemy(base: EnemyConfig): EnemyConfig {
    const mul = this.reactionMul();
    return {
      ...base,
      reactionTimeMs: Math.floor(base.reactionTimeMs * mul),
      threatValue: base.threatValue + (this.config.missionType === 'defense' ? 1 : 0),
    };
  }
}
