import { Application, Container, Sprite, Graphics } from 'pixi.js';
import type { MissionConfig, HitResult, ScoreBreakdown } from '../types/game';
import { HEROES } from '../data/heroes';
import { MissionLoop } from '../game/MissionLoop';
import { AimController } from '../player/AimController';
import { ScopeController } from '../player/ScopeController';
import { WeaponController } from '../player/WeaponController';
import { PowerupController } from '../player/PowerupController';
import { HealthController } from '../player/HealthController';
import { EnemySpawner } from '../enemies/EnemySpawner';
import { MissionObjectiveSystem } from '../objectives/MissionObjectiveSystem';
import { CoverSystem, DestructibleProps, HazardSystem } from '../environment/systems';
import { HudController } from '../ui/HudController';
import { VfxController } from '../ui/VfxController';
import {
  buildBiomeLayers,
  drawCrosshair,
  drawScopeOverlay,
} from '../assets/placeholders';
import { assetLoader } from '../assets/AssetLoader';
import { audio } from '../game/AudioSystem';
import { touchBridge } from '../player/TouchBridge';
import { rankLabel } from '../data/meta';
import type { ProgressionSystem } from '../meta/systems';
import { recoilKick } from '../game/deterministic-timing';
import { getPlatform } from '../platform';

export interface ModeCallbacks {
  onResults: (results: ScoreBreakdown, failed?: string) => void;
  onToast: (msg: string) => void;
}

export class SniperDioramaMode {
  readonly loop: MissionLoop;
  private world = new Container();
  private layers!: ReturnType<typeof buildBiomeLayers>;
  private aim = new AimController();
  private scope = new ScopeController();
  private weapon = new WeaponController();
  private powers = new PowerupController();
  private health = new HealthController();
  private spawner: EnemySpawner;
  private objectives: MissionObjectiveSystem;
  private cover = new CoverSystem();
  private destructibles = new DestructibleProps();
  private hazards = new HazardSystem();
  private hud: HudController;
  private vfx = new VfxController();
  private crosshair: Container = new Container();
  private scopeOverlay: Container | null = null;
  private heroPortrait: Sprite | null = null;
  private telegraphLayer = new Container();
  private kickX = 0;
  private kickY = 0;
  private wasScoped = false;
  private touchScopeActive = false;
  /** Western Sniper: hold primary to ADS, release to fire. */
  private holdAimActive = false;
  private holdAimFrom: 'pointer' | 'space' | 'touch' | null = null;
  /** Opening grace — Western Sniper lets you acquire targets before return fire. */
  private graceLeft = 4.5;
  private hero = HEROES.cole;
  private elapsed = 0;
  private shotsFired = 0;
  private damageKicks = 0;
  private running = false;
  private fireGated = false;
  private unbind: Array<() => void> = [];
  /** Close gallery (range) — no sniper zoom / parallax split. */
  private get isRange(): boolean {
    return this.config.missionType === 'range';
  }

  constructor(
    private app: Application,
    private config: MissionConfig,
    private progression: ProgressionSystem,
    private cb: ModeCallbacks,
  ) {
    this.hero = HEROES[config.heroId] ?? HEROES.cole;
    this.loop = new MissionLoop(config);
    this.spawner = new EnemySpawner(
      app.screen.width,
      app.screen.height,
      this.loop.difficulty,
      config.biome,
    );
    this.objectives = new MissionObjectiveSystem(config);
    this.hud = new HudController(app.screen.width);
    this.aim.stability = this.hero.aimStability;
    this.scope.enterSpeed = this.hero.scopeSpeed;
    // Far diorama: sniper glass. Range halls: peeks are already close — no zoom.
    this.scope.adsZoom = this.isRange ? 1 : 2.55;
    this.powers.cooldownMul = this.hero.powerCooldownMul;
  }

  start(): void {
    this.teardownWorld();
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    this.layers = buildBiomeLayers(this.config.biome, w, h);
    this.cover.build(w, h);
    this.destructibles.build(w, h, this.config.biome);
    this.spawner.clear();
    this.spawner.resize(w, h);
    this.crosshair = drawCrosshair();
    this.vfx.clear();

    this.world = new Container();
    // Keyart → peeks → port lips/frames (covers) → near rail — peeks sit IN the holes, not on wallpaper
    this.world.addChild(
      this.layers.far,
      this.layers.mid,
      this.spawner.root,
      this.layers.covers,
      this.layers.near,
    );
    this.world.addChild(this.destructibles.root, this.hazards.root, this.cover.root);
    this.telegraphLayer.removeChildren();
    this.world.addChild(this.telegraphLayer);
    this.app.stage.addChild(this.world);
    this.app.stage.addChild(this.vfx.root);
    this.app.stage.addChild(this.crosshair);
    this.app.stage.addChild(this.hud.root);
    this.hud.resize(w, h);
    this.mountHeroPortrait();
    audio.ui();
    this.kickX = 0;
    this.kickY = 0;
    this.wasScoped = false;
    this.touchScopeActive = false;
    this.holdAimActive = false;
    this.holdAimFrom = null;
    // Range halls need a longer acquire window — peeks are tiny and discrimination matters
    this.graceLeft = this.config.missionType === 'range' ? 12.5 : 4.5;

    this.health.reset(this.hero.id === 'flint' ? 4 : this.config.missionType === 'range' ? 4 : 3);
    this.weapon = new WeaponController();
    this.powers = new PowerupController();
    this.elapsed = 0;
    this.shotsFired = 0;
    this.damageKicks = 0;
    this.running = true;
    this.fireGated = false;
    this.objectives.propStrikes = 0;

    this.bindInput();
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
    this.teardownWorld();
  }

  private teardownWorld(): void {
    this.scopeOverlay?.destroy({ children: true });
    this.scopeOverlay = null;
    this.heroPortrait?.destroy();
    this.heroPortrait = null;
    this.vfx.clear();
    this.world.destroy({ children: true });
    this.crosshair.parent?.removeChild(this.crosshair);
    this.hud.root.parent?.removeChild(this.hud.root);
    this.vfx.root.parent?.removeChild(this.vfx.root);
  }

  private mountHeroPortrait(): void {
    // Keep the diorama clean — Western Sniper doesn't put a huge hero in the corner
    this.heroPortrait = null;
  }

  private syncHeroPortrait(): void {
    if (!this.heroPortrait || this.hero.id !== 'cole') return;
    const pose = this.scope.scoped
      ? 'scope'
      : this.weapon.fireCooldown > this.weapon.baseInterval * 0.55
        ? 'fire'
        : 'idle';
    const tex =
      assetLoader.heroPose(pose === 'scope' ? 'scope' : pose === 'fire' ? 'fire' : 'idle') ??
      assetLoader.heroPose('idle');
    if (tex) this.heroPortrait.texture = tex;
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
    if (this.graceLeft > 0) this.graceLeft -= rawDt;
    this.aim.update(dt, this.scope.scoped, this.scope.settle);
    this.scope.update(dt);
    this.weapon.update(dt);
    this.powers.update(dt, this.weapon);
    this.hazards.update(dt);
    this.vfx.update(dt);
    this.syncHeroPortrait();
    this.loop.score.frenzyMul = this.powers.frenzy ? 1.5 * this.hero.comboBonus : this.hero.comboBonus;

    if (this.scope.scoped !== this.wasScoped) {
      if (this.scope.scoped) audio.scopeIn();
      else audio.scopeOut();
      this.wasScoped = this.scope.scoped;
    }

    // Touch: far diorama = hold SCOPE then FIRE; range = tap FIRE at crosshair
    if (!this.isRange && touchBridge.scopeHeld) {
      if (!this.scope.scoped) this.scope.setScoped(true);
      this.touchScopeActive = true;
      this.holdAimActive = true;
      this.holdAimFrom = 'touch';
    } else if (this.touchScopeActive) {
      this.touchScopeActive = false;
      if (this.holdAimFrom === 'touch') {
        this.holdAimActive = false;
        this.holdAimFrom = null;
        this.scope.setScoped(false);
      }
    }
    if (touchBridge.firePressed) {
      touchBridge.firePressed = false;
      if (this.isRange || this.scope.readyToFire) this.commitShot();
      else if (!this.isRange) this.loop.sm.toast('Hold AIM, then FIRE');
    }
    if (touchBridge.consumeReload()) {
      this.weapon.startReload();
      if (this.weapon.reloading) audio.reload();
    }
    if (touchBridge.consumePower()) {
      if (this.powers.tryActivate(this.weapon, this.loop.score.focusMeter)) {
        if (this.powers.active?.type === 'focus') this.loop.score.focusMeter = 0;
        audio.powerup();
        this.loop.sm.toast(`${this.powers.active?.type ?? 'power'} activated`);
      }
    }
    if (touchBridge.consumeMute()) {
      audio.setMuted(!audio.muted);
      this.loop.sm.toast(audio.muted ? 'Muted' : 'Sound on');
    }

    this.kickX *= Math.max(0, 1 - dt * 8);
    this.kickY *= Math.max(0, 1 - dt * 8);

    // spawn pending
    if (this.loop.director.pending.length) {
      this.spawner.spawnWaveRequests(this.loop.director.pending);
      this.loop.director.pending = [];
    }

    const firing = this.spawner.update(dt, this.powers.marked);
    for (const e of firing) {
      if (e.consumeFire()) {
        audio.enemyFire();
        if (e.archetype === 'bomber') {
          this.hazards.add(e.view.x, e.view.y, 70, 2.2);
        }
        if (this.graceLeft > 0) continue;
        if (this.powers.absorbHit()) {
          this.loop.sm.toast('Lucky Charm saved you');
          continue;
        }
        audio.damage();
        const kick = recoilKick(this.damageKicks, 6, 8);
        this.damageKicks += 1;
        this.kickX += kick.x;
        this.kickY += kick.y;
        const dead = this.health.damage(1);
        this.loop.score.registerDamage(1);
        if (dead) this.loop.sm.fail('You were gunned down');
      }
    }

    this.drawTelegraphs();

    // Camera: sniper zoom only for FAR diorama. Range halls stay 1:1 (close peeks).
    const W = this.app.screen.width;
    const H = this.app.screen.height;
    const z = this.scope.zoom;
    const useSniperCam = this.scope.scoped && !this.isRange && this.scope.adsZoom > 1.2;

    if (useSniperCam) {
      this.layers.far.x = 0;
      this.layers.mid.x = 0;
      this.layers.near.x = 0;
      this.layers.far.y = 0;
      this.layers.mid.y = 0;
      this.layers.covers.x = 0;
      this.layers.covers.y = 0;
      this.spawner.root.x = 0;
      this.spawner.root.y = 0;
      this.destructibles.root.x = 0;
      this.destructibles.root.y = 0;

      this.world.scale.set(z);
      this.world.x = W / 2 - this.aim.aimX * W * z + this.kickX * 0.55;
      this.world.y = H / 2 - this.aim.aimY * H * z + this.kickY * 0.55;
      this.crosshair.visible = false;
      if (this.heroPortrait) this.heroPortrait.visible = false;
    } else if (this.isRange) {
      // Lock all layers together — no parallax split (that floated peeks over the wallpaper)
      this.layers.far.x = 0;
      this.layers.mid.x = 0;
      this.layers.near.x = 0;
      this.layers.far.y = 0;
      this.layers.mid.y = 0;
      this.layers.covers.x = 0;
      this.layers.covers.y = 0;
      this.spawner.root.x = 0;
      this.spawner.root.y = 0;
      this.destructibles.root.x = 0;
      this.destructibles.root.y = 0;
      this.world.scale.set(1);
      this.world.x = this.kickX * 0.2;
      this.world.y = this.kickY * 0.2;
      this.crosshair.visible = true;
      this.crosshair.alpha = 0.95;
      this.crosshair.scale.set(1);
      this.crosshair.x = this.aim.x * W;
      this.crosshair.y = this.aim.y * H;
      if (this.heroPortrait) {
        this.heroPortrait.visible = true;
        this.heroPortrait.alpha = 0.85;
      }
    } else {
      const ox = (this.aim.aimX - 0.5) * -18 + this.kickX;
      const oy = (this.aim.aimY - 0.5) * -12 + this.kickY;
      this.layers.far.x = ox * 0.15;
      this.layers.mid.x = ox * 0.35;
      this.layers.near.x = ox * 0.55;
      this.layers.far.y = oy * 0.1;
      this.layers.mid.y = oy * 0.2;
      this.layers.covers.x = ox * 0.5;
      this.spawner.root.x = ox * 0.4;
      this.spawner.root.y = oy * 0.25;
      this.destructibles.root.x = ox * 0.4;
      this.destructibles.root.y = oy * 0.25;

      this.world.scale.set(1);
      this.world.x = this.kickX * 0.35;
      this.world.y = this.kickY * 0.35;
      this.crosshair.visible = true;
      this.crosshair.alpha = 0.95;
      this.crosshair.scale.set(1);
      this.crosshair.x = this.aim.x * W;
      this.crosshair.y = this.aim.y * H;
      if (this.heroPortrait) {
        this.heroPortrait.visible = true;
        this.heroPortrait.alpha = 0.92;
      }
    }

    this.updateScopeOverlay();
    this.checkClear();

    if (this.elapsed > this.config.timeParSec * 1.5) {
      this.loop.sm.fail('Time ran out');
    }

    this.syncHud();
  };

  private drawTelegraphs(): void {
    this.telegraphLayer.removeChildren();
    // Range halls: no brass/yellow aim rings — they read as fake “windows” on the keyart.
    if (this.isRange) return;
    for (const e of this.spawner.alive()) {
      if (e.state !== 'aim' && e.state !== 'fire') continue;
      if (!e.view.visible) continue;
      const g = new Graphics();
      const pulse = 0.35 + Math.sin(performance.now() / 140) * 0.15;
      const r = 10 + (e.state === 'fire' ? 6 : 0);
      g.circle(e.view.x, e.view.y - 70 * e.view.scale.y, r).stroke({
        width: 2,
        color: e.priority ? 0x8b1e1e : 0xc4a35a,
        alpha: pulse,
      });
      this.telegraphLayer.addChild(g);
    }
  }

  private updateScopeOverlay(): void {
    if (this.scope.scoped && !this.isRange && this.scope.adsZoom > 1.2) {
      if (!this.scopeOverlay) {
        this.scopeOverlay = drawScopeOverlay(this.app.screen.width, this.app.screen.height);
        this.app.stage.addChildAt(this.scopeOverlay, this.app.stage.getChildIndex(this.crosshair));
      }
      this.scopeOverlay.visible = true;
      const progress = Math.min(1, (this.scope.zoom - 1) / Math.max(0.01, this.scope.adsZoom - 1));
      this.scopeOverlay.alpha = 0.35 + progress * 0.65;
    } else if (this.scopeOverlay) {
      this.scopeOverlay.visible = false;
    }
  }

  private bindInput(): void {
    const view = this.app.canvas;

    const beginHoldAim = (from: 'pointer' | 'space') => {
      this.holdAimActive = true;
      this.holdAimFrom = from;
      this.scope.setScoped(true);
    };

    const endHoldAim = (from: 'pointer' | 'space', shouldFire: boolean) => {
      if (!this.holdAimActive || this.holdAimFrom !== from) return;
      this.holdAimActive = false;
      this.holdAimFrom = null;
      if (shouldFire) {
        if (this.scope.readyToFire) this.commitShot();
        // short tap: cancel quietly (no toast spam)
      }
      this.scope.setScoped(false);
    };

    const onMove = (ev: PointerEvent) => {
      const rect = view.getBoundingClientRect();
      this.aim.setPointer((ev.clientX - rect.left) / rect.width, (ev.clientY - rect.top) / rect.height);
    };

    const onDown = (ev: PointerEvent) => {
      if (ev.button === 0) {
        // Range gallery: click-to-shoot at crosshair (no ADS zoom — targets are close)
        if (this.isRange) {
          this.commitShot();
          ev.preventDefault();
          return;
        }
        // Already scoped with Space/RMB → LMB fires (FPS-style)
        if (this.scope.scoped && this.holdAimFrom !== 'pointer') {
          if (this.scope.readyToFire) this.commitShot();
          ev.preventDefault();
          return;
        }
        // Far diorama / Western Sniper: hold LMB to zoom, release to fire
        beginHoldAim('pointer');
        try {
          view.setPointerCapture(ev.pointerId);
        } catch {
          /* ignore */
        }
        ev.preventDefault();
      }
      // RMB = hold scope only (fine aim + LMB click to shoot) — skip on range
      if ((ev.button === 2 || ev.button === 1) && !this.isRange) {
        beginHoldAim('space');
        ev.preventDefault();
      }
    };

    const onUp = (ev: PointerEvent) => {
      if (this.isRange) return;
      if (ev.button === 0) {
        endHoldAim('pointer', true);
      }
      if (ev.button === 2 || ev.button === 1) {
        endHoldAim('space', false);
      }
    };

    const onCtx = (ev: Event) => ev.preventDefault();

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.repeat) return;
      if (ev.code === 'KeyR') {
        this.weapon.startReload();
        if (this.weapon.reloading) audio.reload();
      }
      if (ev.code === 'KeyE') {
        if (this.powers.tryActivate(this.weapon, this.loop.score.focusMeter)) {
          if (this.powers.active?.type === 'focus') this.loop.score.focusMeter = 0;
          this.loop.sm.toast(`${this.powers.active?.type ?? 'power'} activated`);
          audio.powerup();
        }
      }
      if (ev.code === 'KeyQ') {
        this.weapon.ricochet = true;
        this.loop.sm.toast('Ricochet primed');
        audio.ui();
      }
      if (ev.code === 'KeyM') {
        audio.setMuted(!audio.muted);
        this.loop.sm.toast(audio.muted ? 'Muted' : 'Sound on');
      }
      // Space = hold scope (far diorama only); range is click-to-shoot
      if (ev.code === 'Space' && !this.isRange) {
        ev.preventDefault();
        beginHoldAim('space');
      }
    };

    const onKeyUp = (ev: KeyboardEvent) => {
      if (ev.code === 'Space' && !this.isRange) {
        ev.preventDefault();
        endHoldAim('space', false);
      }
    };

    view.addEventListener('pointermove', onMove);
    view.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    view.addEventListener('contextmenu', onCtx);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    this.unbind.push(
      () => view.removeEventListener('pointermove', onMove),
      () => view.removeEventListener('pointerdown', onDown),
      () => window.removeEventListener('pointerup', onUp),
      () => window.removeEventListener('pointercancel', onUp),
      () => view.removeEventListener('contextmenu', onCtx),
      () => window.removeEventListener('keydown', onKeyDown),
      () => window.removeEventListener('keyup', onKeyUp),
    );
  }

  setFireGate(allow: boolean): void {
    this.fireGated = !allow;
  }

  /** Fire at current aim. Call while scoped (after hold). */
  private commitShot(): void {
    this.fire();
  }

  private fire(): void {
    if (this.fireGated) return;
    if (!this.loop.sm.isActive) return;
    if (!this.weapon.tryFire()) {
      if (this.weapon.ammo <= 0) audio.empty();
      return;
    }
    this.loop.score.registerShot();
    this.scope.kick();
    audio.gunshot();
    const kick = recoilKick(this.shotsFired, 7, 13);
    this.shotsFired += 1;
    this.kickX += kick.x;
    this.kickY += kick.y;

    const w = this.app.screen.width;
    const h = this.app.screen.height;
    const ax = this.aim.aimX * w;
    const ay = this.aim.aimY * h;
    getPlatform().recordMove('shot', { x: this.aim.aimX, y: this.aim.aimY });
    // Muzzle flash at reticle: center when scoped, cursor when somehow not
    const screenAx = this.scope.scoped ? w / 2 : this.aim.x * w;
    const screenAy = this.scope.scoped ? h / 2 : this.aim.y * h;
    const pierce = this.weapon.consumePierce() || this.weapon.piercing;
    // Range has no ADS — don't punish hipfire scoring
    const noScope = this.isRange ? false : !this.scope.scoped || this.scope.zoom < 1.45;
    this.vfx.play('muzzle', screenAx, screenAy, 0.55);
    this.vfx.play('smoke', screenAx + 8, screenAy - 6, 0.4);

    if (this.destructibles.hitTest(ax, ay)) {
      const envHit: HitResult = {
        killed: true,
        headshot: false,
        weakPoint: false,
        throughCover: false,
        moving: false,
        noScope,
        doubleKill: false,
        environmental: true,
        archetype: 'grunt',
        enemyId: 'env',
      };
      const gained = this.loop.score.applyHit(envHit, this.hero.comboBonus);
      this.loop.sm.toast(`Env kill +${gained}`);
      this.hazards.add(ax, ay, 80, 1.5);
      this.vfx.play('explosion', screenAx, screenAy, 0.9);
      audio.explosion();
      for (const e of this.spawner.alive()) {
        if (Math.hypot(e.view.x - ax, e.view.y - ay) < 90) {
          const r = e.applyDamage(99, false, false);
          r.environmental = true;
          this.loop.score.applyHit(r, this.hero.comboBonus);
          this.vfx.play('hit', screenAx, screenAy - 20, 0.7);
        }
      }
      this.checkClear();
      return;
    }

    const sorted = [...this.spawner.alive()].sort((a, b) => a.depth - b.depth);
    let kills = 0;
    const maxPierce = pierce ? 2 : 1;

    for (const e of sorted) {
      if (kills >= maxPierce) break;
      const test = e.hitTest(this.aim.aimX, this.aim.aimY, w, h, pierce || this.weapon.ricochet);
      if (test.civilianHit) {
        this.objectives.hostageSafe = false;
        this.vfx.play('hit', e.view.x - 40, e.view.y - 20, 0.8);
        audio.damage();
        this.loop.sm.toast('CIVILIAN HIT — bounty failed');
        this.loop.sm.fail('Civilian hit — hostage lost');
        return;
      }
      if (!test.hit) continue;

      // Training range: first prop = warning, second prop fails the exam
      if (e.archetype === 'decoy') {
        this.objectives.propStrikes += 1;
        e.applyDamage(99, false, false);
        this.vfx.play('hit', e.view.x, e.view.y - 30, 0.7);
        audio.damage();
        if (this.objectives.propStrikes < 2) {
          this.loop.sm.toast('PROP HIT — warning! One more ends the exam');
          return;
        }
        this.objectives.hostageSafe = false;
        this.loop.sm.toast('PROP HIT — exam failed');
        this.loop.sm.fail('Bystander prop hit — Black Star fails you');
        return;
      }

      if (!e.exposed && this.weapon.ricochet && e.archetype === 'curveDuelist') {
        test.throughCover = true;
      } else if (!e.exposed && !pierce && !this.weapon.ricochet) {
        continue;
      }

      const result = e.applyDamage(1, test.headshot, test.weakPoint);
      result.noScope = noScope;
      result.throughCover = test.throughCover;
      result.moving = e.config.moves && e.exposed;
      if (kills > 0) result.doubleKill = true;
      kills += 1;
      this.vfx.play('hit', e.view.x, e.view.y - 30, 0.65);
      if (result.headshot) audio.headshot();
      else audio.hit();
      const gained = this.loop.score.applyHit(result, this.hero.comboBonus);
      if (result.killed) this.loop.sm.toast(`+${gained}${result.headshot ? ' HS' : ''}`);
    }

    this.weapon.ricochet = false;
    this.checkClear();
  }

  private checkClear(): void {
    if (!this.loop.sm.isActive) return;
    if (this.loop.director.hasQueued || this.loop.director.pending.length > 0) return;
    if (!this.spawner.enemies.length) return;

    if (this.spawner.allCleared(this.config)) {
      const moreWaves = this.loop.sm.waveIndex + 1 < this.config.waves.length;
      // Range exams: clear the hall before next wave so ports don't double-stack
      if (this.config.missionType === 'range') {
        for (const e of this.spawner.enemies) {
          e.alive = false;
          e.view.visible = false;
        }
        if (moreWaves) this.loop.sm.advanceWave();
        else this.loop.sm.clear(this.elapsed);
        return;
      }
      const living = this.spawner.alive().length;
      if (moreWaves && living === 0) {
        this.loop.sm.advanceWave();
      } else if (!moreWaves) {
        this.loop.sm.clear(this.elapsed);
      }
      return;
    }

    if (
      this.config.missionType === 'eliminate' ||
      this.config.missionType === 'defense' ||
      this.config.missionType === 'advance' ||
      this.config.missionType === 'curve' ||
      this.config.missionType === 'range'
    ) {
      if (this.spawner.alive().length === 0) {
        const moreWaves = this.loop.sm.waveIndex + 1 < this.config.waves.length;
        if (moreWaves) {
          this.loop.sm.advanceWave();
        } else {
          this.loop.sm.clear(this.elapsed);
        }
      }
    }
  }

  private syncHud(): void {
    const left = Math.max(0, this.config.timeParSec - this.elapsed);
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
      objective: this.objectives.label(this.spawner),
      timeSec: left,
      toast: this.loop.toast,
    });
  }

  private finish(results?: ScoreBreakdown, failed?: string): void {
    this.running = false;
    if (results) {
      this.loop.sm.toast(`${rankLabel(results.rank)} — ${results.total}`);
    }
    this.cb.onResults(results ?? this.loop.score.finalize(this.config.timeParSec, this.elapsed), failed);
  }
}
