import { Application } from 'pixi.js';
import type { MissionConfig, ScoreBreakdown } from '../types/game';
import { SniperDioramaMode } from '../modes/SniperDioramaMode';
import { ShooterAdvanceMode } from '../modes/ShooterAdvanceMode';
import { ProgressionSystem } from '../meta/systems';

export type ActiveMode = SniperDioramaMode | ShooterAdvanceMode;

export class GameRuntime {
  app: Application | null = null;
  mode: ActiveMode | null = null;
  progression = new ProgressionSystem();
  private host: HTMLElement | null = null;

  async mount(canvasParent: HTMLElement): Promise<Application> {
    // Re-parent existing canvas when React remounts the host (Ride again / new contract)
    if (this.app) {
      if (this.host !== canvasParent) {
        canvasParent.appendChild(this.app.canvas);
        this.host = canvasParent;
        this.app.resizeTo = canvasParent;
        this.app.queueResize();
      }
      return this.app;
    }

    const app = new Application();
    await app.init({
      resizeTo: canvasParent,
      background: '#1a1510',
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
    });
    canvasParent.appendChild(app.canvas);
    app.canvas.style.display = 'block';
    app.canvas.style.width = '100%';
    app.canvas.style.height = '100%';
    this.app = app;
    this.host = canvasParent;
    return app;
  }

  startMission(
    config: MissionConfig,
    onResults: (results: ScoreBreakdown, failed?: string) => void,
  ): void {
    if (!this.app) throw new Error('GameRuntime not mounted');
    this.stopMission();
    const heroId = this.progression.state.selectedHeroId || config.heroId;
    const resolved: MissionConfig = { ...config, heroId };
    const cb = {
      onResults,
      onToast: () => undefined,
    };
    this.mode =
      resolved.mode === 'advance'
        ? new ShooterAdvanceMode(this.app, resolved, this.progression, cb)
        : new SniperDioramaMode(this.app, resolved, this.progression, cb);
    this.mode.start();
  }

  stopMission(): void {
    this.mode?.stop();
    this.mode = null;
    if (this.app) {
      this.app.stage.removeChildren();
    }
  }

  destroy(): void {
    this.stopMission();
    this.app?.destroy(true, { children: true });
    this.app = null;
    this.host = null;
  }
}

export const gameRuntime = new GameRuntime();
