import type { MissionConfig } from '../types/game';
import type { EnemySpawner } from '../enemies/EnemySpawner';

export class HostageObjective {
  safe = true;

  fail(): void {
    this.safe = false;
  }

  complete(spawner: EnemySpawner): boolean {
    return this.safe && !spawner.alive().some((e) => e.archetype === 'hostageTaker');
  }
}

export class DefenseObjective {
  wavesHeld = 0;

  hold(): void {
    this.wavesHeld += 1;
  }

  done(config: MissionConfig): boolean {
    return this.wavesHeld >= config.waves.length;
  }
}

export class EscapeObjective {
  /** Moving bounty escaped if timer ends while boss alive. */
  escaped = false;

  markEscaped(): void {
    this.escaped = true;
  }
}
