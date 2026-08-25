import type { MissionConfig, MissionPhase, ScoreBreakdown } from '../types/game';
import { ScoreSystem } from './ScoreSystem';

export type MissionEvent =
  | { type: 'phase'; phase: MissionPhase }
  | { type: 'wave'; waveId: string; index: number }
  | { type: 'cleared'; results: ScoreBreakdown }
  | { type: 'failed'; reason: string }
  | { type: 'toast'; message: string };

type Listener = (e: MissionEvent) => void;

export class MissionStateMachine {
  phase: MissionPhase = 'intro';
  waveIndex = -1;
  score = new ScoreSystem();
  private listeners = new Set<Listener>();

  constructor(public config: MissionConfig) {}

  on(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(e: MissionEvent): void {
    for (const fn of this.listeners) fn(e);
  }

  start(): void {
    this.phase = 'intro';
    this.waveIndex = -1;
    this.score.reset();
    this.emit({ type: 'phase', phase: 'intro' });
    queueMicrotask(() => this.beginPlay());
  }

  private beginPlay(): void {
    this.phase = 'playing';
    this.emit({ type: 'phase', phase: 'playing' });
    this.advanceWave();
  }

  advanceWave(): boolean {
    const next = this.waveIndex + 1;
    if (next >= this.config.waves.length) {
      this.clear();
      return false;
    }
    this.waveIndex = next;
    const wave = this.config.waves[next];
    this.emit({ type: 'wave', waveId: wave.id, index: next });
    return true;
  }

  pause(): void {
    if (this.phase !== 'playing') return;
    this.phase = 'paused';
    this.emit({ type: 'phase', phase: 'paused' });
  }

  resume(): void {
    if (this.phase !== 'paused') return;
    this.phase = 'playing';
    this.emit({ type: 'phase', phase: 'playing' });
  }

  clear(clearTimeSec?: number): void {
    if (this.phase === 'cleared' || this.phase === 'results') return;
    if (this.config.missionType === 'hostage') {
      this.score.applyObjective('hostage');
    } else if (this.config.missionType === 'priority') {
      this.score.applyObjective('priorityClear');
    } else if (this.config.missionType === 'defense') {
      this.score.applyObjective('protected');
    }
    this.phase = 'cleared';
    this.emit({ type: 'phase', phase: 'cleared' });
    const results = this.score.finalize(this.config.timeParSec, clearTimeSec);
    this.phase = 'results';
    this.emit({ type: 'cleared', results });
    this.emit({ type: 'phase', phase: 'results' });
  }

  fail(reason: string): void {
    if (this.phase === 'failed' || this.phase === 'results') return;
    this.phase = 'failed';
    this.emit({ type: 'failed', reason });
    this.emit({ type: 'phase', phase: 'failed' });
  }

  toast(message: string): void {
    this.emit({ type: 'toast', message });
  }

  get currentWave() {
    return this.config.waves[this.waveIndex];
  }

  get isActive(): boolean {
    return this.phase === 'playing';
  }
}
