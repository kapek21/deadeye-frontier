import type { EncounterWave, MissionConfig, WaveEnemy } from '../types/game';

export interface SpawnRequest {
  waveId: string;
  waveIndex: number;
  enemy: WaveEnemy;
  spawnIndex: number;
}

/** Spawns waves with optional delay; callers poll `pending` after update. */
export class EncounterDirector {
  private queue: { at: number; req: SpawnRequest }[] = [];
  private spawnedWave = -1;
  pending: SpawnRequest[] = [];

  constructor(private config: MissionConfig) {}

  reset(): void {
    this.queue = [];
    this.spawnedWave = -1;
    this.pending = [];
  }

  scheduleWave(waveIndex: number, nowMs: number): void {
    if (waveIndex === this.spawnedWave) return;
    this.spawnedWave = waveIndex;
    const wave = this.config.waves[waveIndex];
    if (!wave) return;
    const delay = wave.delayMs ?? 0;
    wave.enemies.forEach((enemy, i) => {
      this.queue.push({
        at: nowMs + delay + i * 120,
        req: { waveId: wave.id, waveIndex, enemy, spawnIndex: i },
      });
    });
  }

  update(nowMs: number): SpawnRequest[] {
    this.pending = [];
    const remain: typeof this.queue = [];
    for (const item of this.queue) {
      if (item.at <= nowMs) this.pending.push(item.req);
      else remain.push(item);
    }
    this.queue = remain;
    return this.pending;
  }

  get hasQueued(): boolean {
    return this.queue.length > 0;
  }

  peekWave(index: number): EncounterWave | undefined {
    return this.config.waves[index];
  }
}
