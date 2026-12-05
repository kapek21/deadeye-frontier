import { Application, Container, Graphics } from 'pixi.js';
import type { MissionConfig, ScoreBreakdown } from '../types/game';
import { HEROES } from '../data/heroes';
import { MissionLoop } from '../game/MissionLoop';
import { AimController } from '../player/AimController';
import { WeaponController } from '../player/WeaponController';
import { PowerupController } from '../player/PowerupController';
import { HealthController } from '../player/HealthController';
import { EnemySpawner } from '../enemies/EnemySpawner';
import { MissionObjectiveSystem } from '../objectives/MissionObjectiveSystem';
import { HudController } from '../ui/HudController';
import { VfxController } from '../ui/VfxController';
import { buildBiomeLayers, drawCrosshair, drawHeroSilhouette } from '../assets/placeholders';
import { audio } from '../game/AudioSystem';
import { touchBridge } from '../player/TouchBridge';
import type { ProgressionSystem } from '../meta/systems';
import type { ModeCallbacks } from './SniperDioramaMode';
import { rankLabel } from '../data/meta';
import { recoilKick } from '../game/deterministic-timing';
import { getPlatform } from '../platform';

/**
 * Shooter Advance — cover-to-cover, shares scoring/VFX/audio feel with diorama.
 */
export class ShooterAdvanceMode {
  readonly loop: MissionLoop;
  private world = new Container();
  private layers!: ReturnType<typeof buildBiomeLayers>;
  private aim = new AimController();
  private weapon = new WeaponController();
  private powers = new PowerupController();
  private health = new HealthController();
  private spawner: EnemySpawner;
  private objectives: MissionObjectiveSystem;
  private hud: HudController;
  private vfx = new VfxController();
  private telegraphLayer = new Container();
  private crosshair: Container = new Container();
  private heroView: Container;
  private playerX = 120;
  private coverPoints: number[] = [];
  private coverIndex = 0;
  private hero = HEROES.nia;
  private elapsed = 0;
  private shotsFired = 0;
  private damageKicks = 0;
  private running = false;
  private unbind: Array<() => void> = [];
  private moving = false;
  private kickX = 0;
  private kickY = 0;

  constructor(
    private app: Application,
    private config: MissionConfig,
    private progression: ProgressionSystem,
    private cb: ModeCallbacks,
  ) {
    this.hero = HEROES[config.heroId] ?? HEROES.nia;
    this.loop = new MissionLoop(config);
    this.spawner = new EnemySpawner(
      app.screen.width,
      app.screen.height,
      this.loop.difficulty,
      config.biome,
    );
    this.objectives = new MissionObjectiveSystem(config);
    this.hud = new HudController(app.screen.width);
    this.heroView = drawHeroSilhouette(this.hero.color);
    this.weapon.baseInterval = 0.32;
    this.weapon.maxAmmo = 8;
    this.weapon.ammo = 8;
  }

  start(): void {
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    this.layers = buildBiomeLayers(this.config.biome, w * 1.4, h);
    this.coverPoints = [120, 280, 440, 600, 760, 920];
    this.coverIndex = 0;
    this.playerX = this.coverPoints[0];
    this.spawner.clear();
    this.spawner.resize(w * 1.4, h);
    this.crosshair = drawCrosshair();
    this.heroView = drawHeroSilhouette(this.hero.color);
    this.vfx.clear();
    this.kickX = 0;
    this.kickY = 0;

    this.world = new Container();
    this.world.addChild(this.layers.far, this.layers.mid, this.spawner.root, this.layers.near, this.layers.covers);
    this.world.addChild(this.telegraphLayer);
    this.heroView.y = h * 0.72;
    this.heroView.x = this.playerX;
    this.world.addChild(this.heroView);

    for (const cx of this.coverPoints) {
      const g = new Graphics();
      g.roundRect(cx - 30, h * 0.7, 60, 36, 4).fill({ color: 0x5c4033, alpha: 0.85 });
      this.world.addChild(g);
    }

    this.app.stage.addChild(this.world);
    this.app.stage.addChild(this.vfx.root);
    this.app.stage.addChild(this.crosshair);
    this.app.stage.addChild(this.hud.root);
    this.hud.resize(w, h);

    this.health.reset(this.hero.id === 'flint' ? 4 : 3);
    this.elapsed = 0;
    this.shotsFired = 0;
    this.damageKicks = 0;
    this.running = true;
    this.bindInput();
    audio.ui();

    this.loop.sm.on((e) => {
      if (e.type === 'failed') this.finish(undefined, e.reason);
      if (e.type === 'cleared') {
        this.progression.recordRun(
          {
            missionId: this.config.id,
            score: e.results.total,
            rank: e.results.rank,
            accuracy: e.results.accuracy,
            headshotRate: e.results.headshotRate,
            clearTimeSec: e.results.clearTimeSec,
            noDamage: e.results.noDamage,
            at: Date.now(),
          },
          this.loop.score.kills,
          this.loop.score.maxCombo,
        );
        this.finish(e.results);
      }
    });
    this.loop.start();
    this.app.ticker.add(this.tick);
  }

  stop(): void {
    this.running = false;
    this.app.ticker.remove(this.tick);
    this.unbind.forEach((fn) => fn());
    this.unbind = [];
    this.vfx.clear();
    this.world.destroy({ children: true });
    this.crosshair.parent?.removeChild(this.crosshair);
    this.hud.root.parent?.removeChild(this.hud.root);
    this.vfx.root.parent?.removeChild(this.vfx.root);
  }

  private tick = (): void => {
    this.hud.resize(this.app.screen.width, this.app.screen.height);
    if (!this.running || !this.loop.sm.isActive) {
      this.syncHud();
      return;
    }
    const rawDt = this.app.ticker.deltaMS / 1000;
    const dt = rawDt * this.powers.timeScale;
    this.elapsed += rawDt;
    this.loop.setGameTime(this.elapsed);
    this.loop.update(dt, rawDt);
    this.weapon.update(dt);
    this.powers.update(dt, this.weapon);
    this.vfx.update(dt);
    this.aim.stability = this.hero.aimStability;
    this.aim.update(dt, false);
    this.loop.score.frenzyMul = this.powers.frenzy ? 1.5 * this.hero.comboBonus : this.hero.comboBonus;

    this.kickX *= Math.max(0, 1 - dt * 8);
    this.kickY *= Math.max(0, 1 - dt * 8);

    if (touchBridge.firePressed) {
      touchBridge.firePressed = false;
      this.fire();
    }
    if (touchBridge.consumeReload()) {
      this.weapon.startReload();
      if (this.weapon.reloading) audio.reload();
    }
    if (touchBridge.consumePower()) {
      if (this.powers.tryActivate(this.weapon, this.loop.score.focusMeter)) {
        if (this.powers.active?.type === 'focus') this.loop.score.focusMeter = 0;
        audio.powerup();
      }
    }
    const cover = touchBridge.consumeCover();
    if (cover !== 0) {
      this.coverIndex = Math.max(0, Math.min(this.coverPoints.length - 1, this.coverIndex + cover));
    }
    if (touchBridge.consumeMute()) {
      audio.setMuted(!audio.muted);
    }

    if (this.loop.director.pending.length) {
      this.spawner.spawnWaveRequests(this.loop.director.pending);
      this.loop.director.pending = [];
    }

    const target = this.coverPoints[this.coverIndex] ?? this.playerX;
    if (Math.abs(this.playerX - target) > 2) {
      this.moving = true;
      this.playerX += Math.sign(target - this.playerX) * 240 * dt;
    } else {
      this.moving = false;
      this.playerX = target;
    }
    this.heroView.x = this.playerX;

    const camX =
      Math.min(0, Math.max(-(this.app.screen.width * 0.4), this.app.screen.width * 0.35 - this.playerX)) +
      this.kickX;
    this.world.x = camX;
    this.world.y = this.kickY;

    const firing = this.spawner.update(dt, this.powers.marked);
    for (const e of firing) {
      if (e.consumeFire()) {
        if (e.view.x > this.playerX - 40) {
          audio.enemyFire();
          if (this.powers.absorbHit()) {
            this.loop.sm.toast('Lucky Charm');
            continue;
          }
          audio.damage();
          const kick = recoilKick(this.damageKicks, 5, 6);
          this.damageKicks += 1;
          this.kickX += kick.x;
          this.kickY += kick.y;
          if (this.health.damage(1)) this.loop.sm.fail('Dropped in the street');
          this.loop.score.registerDamage(1);
        }
      }
    }

    this.drawTelegraphs();

    this.crosshair.x = this.aim.aimX * this.app.screen.width;
    this.crosshair.y = this.aim.aimY * this.app.screen.height;

    if (this.spawner.allCleared(this.config) && !this.loop.director.hasQueued) {
      const more = this.loop.sm.waveIndex + 1 < this.config.waves.length;
      if (more && this.spawner.alive().length === 0) this.loop.sm.advanceWave();
      else if (!more && this.spawner.alive().length === 0) this.loop.sm.clear(this.elapsed);
    }

    if (this.elapsed > this.config.timeParSec * 1.5) this.loop.sm.fail('Time ran out');
    this.syncHud();
  };

  private drawTelegraphs(): void {
    this.telegraphLayer.removeChildren();
    for (const e of this.spawner.alive()) {
      if (e.state !== 'aim' && e.state !== 'fire') continue;
      if (e.view.x < this.playerX - 20) continue;
      const g = new Graphics();
      const pulse = 0.45 + Math.sin(performance.now() / 120) * 0.2;
      g.circle(e.view.x, e.view.y - 45, 16).stroke({
        width: 2,
        color: e.priority ? 0x8b1e1e : 0xc4a35a,
        alpha: pulse,
      });
      this.telegraphLayer.addChild(g);
    }
  }

  private bindInput(): void {
    const view = this.app.canvas;
    const onMove = (ev: PointerEvent) => {
      const rect = view.getBoundingClientRect();
      this.aim.setPointer((ev.clientX - rect.left) / rect.width, (ev.clientY - rect.top) / rect.height);
    };
    const onDown = (ev: PointerEvent) => {
      if (ev.button === 0) this.fire();
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.code === 'KeyW' || ev.code === 'KeyD' || ev.code === 'ArrowRight') {
        this.coverIndex = Math.min(this.coverPoints.length - 1, this.coverIndex + 1);
      }
      if (ev.code === 'KeyA' || ev.code === 'ArrowLeft') {
        this.coverIndex = Math.max(0, this.coverIndex - 1);
      }
      if (ev.code === 'KeyR') {
        this.weapon.startReload();
        if (this.weapon.reloading) audio.reload();
      }
      if (ev.code === 'KeyE') {
        if (this.powers.tryActivate(this.weapon, this.loop.score.focusMeter)) {
          if (this.powers.active?.type === 'focus') this.loop.score.focusMeter = 0;
          audio.powerup();
          this.loop.sm.toast(`${this.powers.active?.type ?? 'power'} activated`);
        }
      }
      if (ev.code === 'KeyM') {
        audio.setMuted(!audio.muted);
        this.loop.sm.toast(audio.muted ? 'Muted' : 'Sound on');
      }
    };
    view.addEventListener('pointermove', onMove);
    view.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    this.unbind.push(
      () => view.removeEventListener('pointermove', onMove),
      () => view.removeEventListener('pointerdown', onDown),
      () => window.removeEventListener('keydown', onKey),
    );
  }

  private fire(): void {
    if (!this.loop.sm.isActive || this.moving) return;
    if (!this.weapon.tryFire()) {
      if (this.weapon.ammo <= 0) audio.empty();
      return;
    }
    this.loop.score.registerShot();
    audio.gunshot();
    const kick = recoilKick(this.shotsFired, 4, 5);
    this.shotsFired += 1;
    this.kickX += kick.x;
    this.kickY += kick.y;
    getPlatform().recordMove('shot', { x: this.aim.aimX, y: this.aim.aimY });

    const worldAimX = this.aim.aimX * this.app.screen.width - this.world.x;
    const worldAimY = this.aim.aimY * this.app.screen.height - this.world.y;
    const pierce = this.weapon.consumePierce();
    const w = this.app.screen.width * 1.4;
    const h = this.app.screen.height;

    this.vfx.play('muzzle', this.aim.aimX * this.app.screen.width, this.aim.aimY * this.app.screen.height, 0.5);

    let hits = 0;
    for (const e of this.spawner.alive()) {
      if (e.view.x > this.playerX + 40) e.exposed = true;
      const nx = worldAimX / w;
      const ny = worldAimY / h;
      const test = e.hitTest(nx, ny, w, h, pierce);
      const direct =
        Math.abs(e.view.x - worldAimX) < 44 * e.view.scale.x &&
        Math.abs(e.view.y - worldAimY) < 60 * e.view.scale.y;
      if (!test.hit && !direct) continue;
      const result = e.applyDamage(1, test.headshot || worldAimY < e.view.y - 30, test.weakPoint);
      result.noScope = true;
      result.moving = e.config.moves;
      this.loop.score.applyHit(result, this.hero.comboBonus);
      this.vfx.play('hit', e.view.x + this.world.x, e.view.y - 30 + this.world.y, 0.6);
      if (result.headshot) audio.headshot();
      else audio.hit();
      hits += 1;
      if (!pierce) break;
    }
    void hits;
  }

  private syncHud(): void {
    this.hud.set({
      score: this.loop.score.frontierScore,
      hp: this.health.hp,
      maxHp: this.health.maxHp,
      ammo: this.weapon.ammo,
      maxAmmo: this.weapon.maxAmmo,
      reloading: this.weapon.reloading,
      combo: this.loop.score.comboChain,
      focus: this.loop.score.focusMeter,
      powerReady: this.powers.ready,
      powerActive: this.powers.active?.type ?? null,
      objective: this.objectives.label(this.spawner) + (this.moving ? ' (moving…)' : ' — A/D cover'),
      timeSec: Math.max(0, this.config.timeParSec - this.elapsed),
      toast: this.loop.toast,
    });
  }

  private finish(results?: ScoreBreakdown, failed?: string): void {
    this.running = false;
    const r = results ?? this.loop.score.finalize(this.config.timeParSec, this.elapsed);
    if (results) this.loop.sm.toast(rankLabel(results.rank));
    this.cb.onResults(r, failed);
  }
}
