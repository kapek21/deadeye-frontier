import { Container } from 'pixi.js';
import type { MissionConfig } from '../types/game';
import { ENEMIES } from '../data/enemies';
import { createEnemyFromArchetype, EnemyEntity } from './EnemyEntity';
import type { DifficultyScaler } from '../game/DifficultyScaler';
import type { SpawnRequest } from '../game/EncounterDirector';
import { getRangeHall } from '../environment/RangeHalls';
import { peekDelaySec, timingKeyFor } from '../game/deterministic-timing';

export class EnemySpawner {
  enemies: EnemyEntity[] = [];
  root = new Container();
  biome = 'dust-town';

  constructor(
    private width: number,
    private height: number,
    private difficulty: DifficultyScaler,
    biome = 'dust-town',
  ) {
    this.biome = biome;
  }

  clear(): void {
    for (const e of this.enemies) e.view.destroy({ children: true });
    this.enemies = [];
    this.root.removeChildren();
  }

  /** True if a living peek already owns this range port / cover slot. */
  private slotOccupied(slot: number, coverSlot?: string | null): boolean {
    return this.alive().some((e) => {
      if (coverSlot) return e.coverSlot === coverSlot;
      return e.slot === slot;
    });
  }

  /** Pick a free port index for range halls (avoids two peeks in one window). */
  private freeRangeSlot(preferred: number, hallPortCount: number): number | null {
    if (!this.slotOccupied(preferred)) return preferred;
    for (let i = 1; i < hallPortCount; i++) {
      const cand = (preferred + i) % hallPortCount;
      if (!this.slotOccupied(cand)) return cand;
    }
    return null;
  }

  spawn(req: SpawnRequest): EnemyEntity | null {
    const base = ENEMIES[req.enemy.archetype];
    const cfg = this.difficulty.scaleEnemy(base);
    if (req.enemy.hpOverride) cfg.hp = req.enemy.hpOverride;
    const hall = getRangeHall(this.biome);
    const timingKey = timingKeyFor(req.waveIndex, req.spawnIndex);
    if (hall) {
      // Training ranges: longer telegraph so discrimination reads as fair, not twitch
      cfg.reactionTimeMs = Math.round(cfg.reactionTimeMs * hall.tempo * 1.4);
    }
    const useDustCover = this.biome === 'dust-town' || this.biome === 'dust_town';
    let slot = req.enemy.slot;
    if (hall) {
      const free = this.freeRangeSlot(req.enemy.slot, hall.ports.length);
      if (free == null) return null; // all ports busy — skip rather than stack
      slot = free;
    }
    const entity = createEnemyFromArchetype(
      req.enemy.archetype,
      cfg,
      slot,
      req.enemy.depth,
      this.width,
      this.height,
      req.enemy.priority,
      req.enemy.coverSlot,
      useDustCover,
      this.biome,
      timingKey,
      req.waveIndex,
      req.spawnIndex,
      req.enemy.propVariant,
      req.enemy.alienVariant,
    );
    entity.startPeekSoon(peekDelaySec('initial', timingKey, !!hall));
    this.enemies.push(entity);
    this.root.addChild(entity.view);
    // Near cover draws above far balconies
    entity.view.zIndex = Math.round(entity.depth * 100);
    this.root.sortableChildren = true;
    return entity;
  }

  spawnWaveRequests(reqs: SpawnRequest[]): void {
    for (const r of reqs) this.spawn(r);
  }

  /** Still-alive peeks that haven't finished their one gallery appearance. */
  activeRangeThreats(): EnemyEntity[] {
    return this.alive().filter((e) => e.rangeTarget);
  }

  alive(): EnemyEntity[] {
    return this.enemies.filter((e) => e.alive);
  }

  priorityAlive(): EnemyEntity[] {
    return this.alive().filter((e) => e.priority);
  }

  update(dt: number, marked: boolean): EnemyEntity[] {
    const firing: EnemyEntity[] = [];
    for (const e of this.enemies) {
      e.update(dt, marked);
      if (e.state === 'fire') firing.push(e);
    }
    this.purgeRetiredRange();
    return firing;
  }

  /** Tear down retired range sprites (keep stubs in `enemies` for wave bookkeeping). */
  private purgeRetiredRange(): void {
    for (const e of this.enemies) {
      if (e.rangeTarget && !e.alive && e.view.parent) {
        this.root.removeChild(e.view);
        e.view.destroy({ children: true });
      }
    }
  }

  resize(w: number, h: number): void {
    this.width = w;
    this.height = h;
  }

  /** For objective checks against mission type. */
  allCleared(config: MissionConfig): boolean {
    if (config.missionType === 'priority') {
      return this.priorityAlive().length === 0 && this.enemies.some((e) => e.priority);
    }
    if (config.missionType === 'hostage') {
      return !this.alive().some((e) => e.archetype === 'hostageTaker');
    }
    if (config.missionType === 'moving') {
      return !this.alive().some((e) => e.archetype === 'boss');
    }
    if (config.missionType === 'range') {
      // Clear all hostiles; decoys may remain (they despawn on their own fire cycle)
      const hostiles = this.alive().filter((e) => e.archetype !== 'decoy');
      return hostiles.length === 0 && this.enemies.some((e) => e.archetype !== 'decoy');
    }
    return this.alive().length === 0 && this.enemies.length > 0;
  }
}
