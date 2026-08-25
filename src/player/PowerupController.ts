import { POWERUPS } from '../data/powerups';
import type { PowerUpType } from '../types/game';
import type { WeaponController } from './WeaponController';

export interface ActivePower {
  type: PowerUpType;
  remaining: number;
  charges?: number;
}

/** MVP cycle: Focus (meter) ↔ Pierce (free after Focus once / always as next). */
export class PowerupController {
  ready: PowerUpType | null = 'focus';
  active: ActivePower | null = null;
  marked = false;
  timeScale = 1;
  frenzy = false;
  safetyCharges = 0;
  cooldownMul = 1;
  /** Focus unlocks at 80 — readable hero window without farming forever. */
  private meterThreshold = 80;
  private mvpOrder: PowerUpType[] = ['focus', 'pierce'];

  update(dt: number, weapon: WeaponController): void {
    if (!this.active) return;
    if (this.active.remaining > 0) {
      this.active.remaining -= dt;
      if (this.active.remaining <= 0) this.deactivate(weapon);
    }
  }

  tryActivate(weapon: WeaponController, focusMeter: number): boolean {
    if (this.active || !this.ready) return false;
    if (this.ready === 'focus' && focusMeter < this.meterThreshold) return false;

    const cfg = POWERUPS[this.ready];
    if (!cfg) return false;

    this.active = {
      type: this.ready,
      remaining: this.ready === 'focus' ? 3.5 : (cfg.durationMs ?? 0) / 1000,
      charges: cfg.charges,
    };

    switch (this.ready) {
      case 'focus':
        // 0.42 — strong but not bullet-time cheese
        this.timeScale = 0.42;
        break;
      case 'pierce':
        weapon.piercing = true;
        // pierce is a single shot — expire immediately after arming
        this.active.remaining = 0.05;
        break;
      case 'mark':
        this.marked = true;
        break;
      case 'reload':
        weapon.intervalMul = 0.55;
        break;
      case 'ricochet':
        weapon.ricochet = true;
        break;
      case 'safety':
        this.safetyCharges = 1;
        break;
      case 'score':
        this.frenzy = true;
        break;
      case 'stun':
        break;
    }

    this.cycleReady();
    return true;
  }

  private deactivate(weapon: WeaponController): void {
    if (!this.active) return;
    switch (this.active.type) {
      case 'focus':
        this.timeScale = 1;
        break;
      case 'mark':
        this.marked = false;
        break;
      case 'reload':
        weapon.intervalMul = 1;
        break;
      case 'score':
        this.frenzy = false;
        break;
    }
    this.active = null;
  }

  private cycleReady(): void {
    const idx = this.ready ? this.mvpOrder.indexOf(this.ready) : -1;
    this.ready = this.mvpOrder[(idx + 1) % this.mvpOrder.length];
  }

  absorbHit(): boolean {
    if (this.safetyCharges > 0) {
      this.safetyCharges -= 1;
      return true;
    }
    return false;
  }
}
