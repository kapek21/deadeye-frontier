import type { MissionConfig, ScoreBreakdown } from '../types/game';
import { MissionStateMachine } from './MissionStateMachine';
import { EncounterDirector } from './EncounterDirector';
import { DifficultyScaler } from './DifficultyScaler';
import { ScoreSystem } from './ScoreSystem';

export class MissionLoop {
  readonly sm: MissionStateMachine;
  readonly director: EncounterDirector;
  readonly difficulty: DifficultyScaler;
  results: ScoreBreakdown | null = null;
  toast = '';
  /** Mission clock in ms — drives spawn queue (not wall clock). */
  gameTimeMs = 0;

  constructor(public config: MissionConfig) {
    this.sm = new MissionStateMachine(config);
    this.director = new EncounterDirector(config);
    this.difficulty = new DifficultyScaler(config);
    this.sm.on((e) => {
      if (e.type === 'wave') this.director.scheduleWave(e.index, this.gameTimeMs);
      if (e.type === 'cleared') this.results = e.results;
      if (e.type === 'toast') this.toast = e.message;
    });
  }

  get score(): ScoreSystem {
    return this.sm.score;
  }

  start(): void {
    this.results = null;
    this.gameTimeMs = 0;
    this.director.reset();
    this.sm.start();
  }

  setGameTime(sec: number): void {
    this.gameTimeMs = Math.max(0, sec * 1000);
  }

  update(dt: number, gameDt?: number): void {
    if (!this.sm.isActive) return;
    this.score.update(dt, gameDt);
    this.director.update(this.gameTimeMs);
  }
}
