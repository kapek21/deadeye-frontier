import type { MissionConfig } from '../types/game';
import type { EnemySpawner } from '../enemies/EnemySpawner';

export class MissionObjectiveSystem {
  hostageSafe = true;
  defenseHold = true;

  constructor(private config: MissionConfig) {}

  label(spawner: EnemySpawner): string {
    switch (this.config.missionType) {
      case 'eliminate':
        return `ELIMINATE ALL — ${spawner.alive().length} left`;
      case 'priority':
        return `PRIORITY KILLS — ${spawner.priorityAlive().length} marked`;
      case 'hostage':
        return this.hostageSafe ? 'HOSTAGE RESCUE — clean shot only' : 'HOSTAGE DOWN';
      case 'defense':
        return `DEFEND — waves remaining`;
      case 'moving':
        return 'MOVING TARGET — drop the bounty';
      case 'curve':
        return 'CURVE BULLET — bend around cover [Q ricochet]';
      case 'advance':
        return 'SHOOTER ADVANCE — push and clear';
      case 'range': {
        const hostiles = spawner.alive().filter((e) => e.archetype !== 'decoy').length;
        return `RANGE EXAM — aliens left ${hostiles} · do NOT shoot civilians`;
      }
      default:
        return 'OBJECTIVE';
    }
  }

  checkFail(spawner: EnemySpawner): string | null {
    if (this.config.missionType === 'hostage' && !this.hostageSafe) return 'Hostage eliminated';
    if (this.config.missionType === 'range' && !this.hostageSafe) return 'Innocent target hit';
    if (this.config.missionType === 'priority') {
      // fail if bomber priority fires too many times — handled elsewhere
    }
    void spawner;
    return null;
  }
}
