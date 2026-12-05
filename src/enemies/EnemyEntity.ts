import { Container, Sprite, Graphics } from 'pixi.js';
import type { CoverSlotId, EnemyArchetype, EnemyConfig, HitResult } from '../types/game';
import { ENEMIES } from '../data/enemies';
import { drawEnemyBody } from '../assets/placeholders';
import type { AnimName } from '../assets/animations';
import { assetLoader } from '../assets/AssetLoader';
import { layoutForSlot, resolveCoverSlot } from '../environment/CoverSlots';
import { getRangeHall, layoutForPort, portLocalBounds } from '../environment/RangeHalls';
import { peekDelaySec } from '../game/deterministic-timing';
import { propIndexForHall } from '../game/campaign';
import { audio } from '../game/AudioSystem';
import { DECOY_PROP_VARIANTS } from '../data/enemies';

export type EnemyState = 'hidden' | 'peek' | 'aim' | 'fire' | 'hit' | 'dead';

export class EnemyEntity {
  id: string;
  archetype: EnemyArchetype;
  config: EnemyConfig;
  hp: number;
  slot: number;
  depth: number;
  coverSlot: CoverSlotId | null = null;
  rangeTarget = false;
  /** Gallery bystander prop variant index (jug/balloon/bottle/can). */
  propIndex = 0;
  priority: boolean;
  state: EnemyState = 'hidden';
  view: Container;
  body: Container;
  private sprite: Sprite | null = null;
  private portMask: Graphics | null = null;
  x = 0;
  y = 0;
  telegraph = 0;
  peekTimer = 0;
  timingKey = 0;
  movePhase = 0;
  exposed = false;
  alive = true;
  private anim: AnimName = 'idle';
  private animT = 0;
  private baseScale = 1;
  private flash = 0;
  private displayHeight = 180;
  /** Range gallery: one pop-up per spawn — no recycling the same window. */
  private peeksLeft = 999;

  constructor(opts: {
    id: string;
    archetype: EnemyArchetype;
    config: EnemyConfig;
    slot: number;
    depth: number;
    coverSlot?: CoverSlotId | null;
    rangeTarget?: boolean;
    propIndex?: number;
    priority?: boolean;
    x: number;
    y: number;
    displayHeight?: number;
    timingKey?: number;
    /** Clip peek into the painted port hole (range halls). */
    portMask?: { x: number; y: number; w: number; h: number; shape?: 'round' | 'ellipse' } | null;
  }) {
    this.id = opts.id;
    this.archetype = opts.archetype;
    this.config = opts.config;
    this.hp = opts.config.hp;
    this.slot = opts.slot;
    this.depth = opts.depth;
    this.timingKey = opts.timingKey ?? 0;
    this.coverSlot = opts.coverSlot ?? null;
    this.rangeTarget = !!opts.rangeTarget;
    this.propIndex = opts.propIndex ?? 0;
    this.priority = !!opts.priority;
    this.x = opts.x;
    this.y = opts.y;
    this.view = new Container();
    this.displayHeight = opts.displayHeight ?? 180 * (opts.config.scale ?? 1);
    // Shooting gallery: each target rises once, then leaves the port empty
    this.peeksLeft = this.rangeTarget ? 1 : 999;

    const art = assetLoader.makeEnemySprite(
      opts.archetype,
      this.displayHeight,
      this.coverSlot ?? undefined,
      { rangeTarget: this.rangeTarget, propIndex: this.propIndex },
    );
    if (art.children.length) {
      this.body = art;
      this.sprite = (art as Container & { sprite?: Sprite }).sprite ?? (art.children[0] as Sprite);
    } else {
      this.body = drawEnemyBody(opts.archetype, 56, 90, this.propIndex);
    }
    this.view.addChild(this.body);

    // Port clip masks were making peeks invisible under Pixi 8 stencil quirks
    // (renderable=false / alpha=0 emptied the mask). Size peeks to the opening instead.
    void opts.portMask;

    // Soft contact shadow — skip for cover/range peeks (baked into art)
    if (!this.coverSlot && !this.rangeTarget) {
      const shadow = new Graphics();
      shadow.ellipse(0, 8, 42, 10).fill({ color: 0x000000, alpha: 0.28 });
      shadow.zIndex = -2;
      this.view.addChildAt(shadow, 0);
    }
    this.view.sortableChildren = true;

    if (opts.archetype === 'hostageTaker') {
      const civIdle = assetLoader.civilianPose('idle', this.coverSlot ?? undefined);
      const civFear = assetLoader.civilianPose('fear', this.coverSlot ?? undefined);
      const civTex = civFear ?? civIdle;
      if (civTex && !this.coverSlot) {
        // Full-body hostage: separate civilian offset. Cover peeks bake hostage+civ into one plate.
        const civ = new Sprite(civTex);
        civ.anchor.set(0.5, 0.85);
        civ.scale.set((170 * (opts.config.scale ?? 1)) / Math.max(civTex.height, 1));
        civ.scale.x *= -1;
        civ.x = -52;
        civ.y = 4;
        civ.zIndex = -1;
        civ.label = 'civilian';
        this.view.addChildAt(civ, 0);
        this.body.zIndex = 1;
      }
    }

    this.view.x = opts.x;
    this.view.y = opts.y;
    // Cover / range slots bake scale into displayHeight; street enemies still use depth scale.
    this.baseScale = this.coverSlot || this.rangeTarget ? 1 : 0.85 + (1 - opts.depth) * 0.35;
    this.view.scale.set(this.baseScale);
    this.setState('hidden');
  }

  private applyPoseTexture(): void {
    if (!this.sprite) return;
    const useWeak =
      this.archetype === 'shield' && (this.state === 'aim' || this.state === 'peek') && this.priority;
    const tex = assetLoader.enemyAnimTexture(this.archetype, this.anim, {
      weakpoint: useWeak,
      coverSlot: this.coverSlot ?? undefined,
      rangeTarget: this.rangeTarget,
      propIndex: this.propIndex,
    });
    if (tex) this.sprite.texture = tex;
  }

  setState(s: EnemyState): void {
    const from = this.state;
    this.state = s;
    this.exposed = s === 'peek' || s === 'aim' || s === 'fire';
    if (this.rangeTarget && from === 'hidden' && s === 'peek') audio.peek();
    const animMap: Record<EnemyState, AnimName> = {
      hidden: 'idle',
      peek: 'peek',
      aim: 'aim',
      fire: 'fire',
      hit: 'hit',
      dead: 'death',
    };
    // Runners still slide, but Pack05/06 peeks stay on peek/aim art (no run sprite).
    if (this.config.moves && (s === 'peek' || s === 'aim') && !this.coverSlot && !this.rangeTarget) {
      this.anim = 'run';
    } else {
      this.anim = animMap[s];
    }
    this.animT = 0;
    this.applyPoseTexture();

    // light procedural staging on top of real key poses
    const cover = !!this.coverSlot || this.rangeTarget;
    if (s === 'hidden') {
      this.body.alpha = 0; // fully behind cover — no ghost silhouettes
      this.body.y = cover ? 18 : 28;
      this.body.scale.set(1);
      this.body.rotation = 0;
      this.view.visible = false;
    } else if (s === 'peek') {
      this.view.visible = true;
      this.body.alpha = 1;
      this.body.y = cover ? 6 : 10;
      this.body.scale.set(1);
      this.body.rotation = 0;
    } else if (s === 'aim') {
      this.view.visible = true;
      this.body.alpha = 1;
      this.body.y = 0;
      this.body.scale.set(cover ? 1 : 1.02);
      this.body.rotation = 0;
    } else if (s === 'fire') {
      this.view.visible = true;
      this.body.alpha = 1;
      this.body.y = 0;
      this.body.scale.set(cover ? 1.02 : 1.06);
      this.body.rotation = 0;
    } else if (s === 'hit') {
      this.view.visible = true;
      this.flash = 0.18;
      this.body.alpha = 1;
      this.body.rotation = cover ? 0.02 : 0.05;
    } else if (s === 'dead') {
      // Range gallery: never leave a ghost silhouette in the painted port
      if (this.rangeTarget) {
        this.body.alpha = 0;
        this.view.visible = false;
      } else {
        this.view.visible = true;
        this.body.alpha = 1;
        this.body.rotation = 0;
        this.body.y = cover ? 4 : 8;
        this.body.scale.set(1);
      }
    }
  }

  update(dt: number, marked: boolean): void {
    if (!this.alive && this.state === 'dead') {
      if (this.rangeTarget) {
        this.body.alpha = 0;
        this.view.visible = false;
        return;
      }
      this.body.alpha = Math.max(0.15, this.body.alpha - dt * 0.35);
      return;
    }
    if (!this.alive) return;

    this.animT += dt;
    if (this.flash > 0) {
      this.flash -= dt;
      this.body.tint = 0xff6666;
    } else     if (marked && this.priority) {
      this.body.tint = 0xffaaaa;
    } else {
      this.body.tint = 0xffffff;
    }

    // Civilian fear pose when taker aims (non-cover dual sprite only)
    if (this.archetype === 'hostageTaker' && !this.coverSlot) {
      const civ = this.view.children.find((c) => (c as Sprite).label === 'civilian') as Sprite | undefined;
      if (civ) {
        const fear = assetLoader.civilianPose('fear');
        const idle = assetLoader.civilianPose('idle');
        if (this.state === 'aim' || this.state === 'fire') {
          if (fear) civ.texture = fear;
        } else if (idle) {
          civ.texture = idle;
        }
      }
    }

    // idle bob / aim pulse — keep cover/range peeks almost still
    const bobAmp = this.coverSlot || this.rangeTarget ? 0.6 : 2;
    const bob = Math.sin(this.animT * (this.state === 'aim' ? 10 : 3)) * (this.state === 'aim' ? 0.8 : bobAmp);
    if (this.state === 'peek') this.body.y = (this.coverSlot || this.rangeTarget ? 6 : 14) + bob * 0.3;
    else if (this.state === 'aim') this.body.y = bob * 0.35;
    else if (this.state === 'fire') this.body.x = Math.sin(this.animT * 40) * (this.coverSlot || this.rangeTarget ? 1 : 2);
    else if (this.state === 'hidden') this.body.y = (this.coverSlot || this.rangeTarget ? 18 : 36) + bob * 0.2;

    if (this.config.moves && this.exposed && !this.coverSlot && !this.rangeTarget) {
      this.movePhase += dt;
      this.view.x = this.x + Math.sin(this.movePhase * 1.8) * 40;
      // fake run cycle squash
      this.body.scale.y = 1 + Math.sin(this.movePhase * 10) * 0.04;
    } else {
      this.view.x = this.x;
    }

    switch (this.state) {
      case 'hidden':
        this.peekTimer -= dt;
        if (this.peekTimer <= 0) {
          if (this.peeksLeft <= 0) {
            // Port stays empty — don't recycle the same window
            this.retireFromPort();
            break;
          }
          this.peeksLeft -= 1;
          this.setState('peek');
          this.telegraph = this.config.reactionTimeMs / 1000;
        }
        break;
      case 'peek':
        this.telegraph -= dt;
        // rise toward aim
        this.body.y = Math.max(0, this.body.y - dt * 40);
        if (this.telegraph <= this.config.reactionTimeMs / 1000 * 0.45) {
          this.setState('aim');
        }
        break;
      case 'aim':
        this.telegraph -= dt;
        if (this.telegraph <= 0) {
          // Decoys never shoot — duck away and leave the port (range: no re-peek)
          if (this.archetype === 'decoy') {
            if (this.rangeTarget) {
              this.retireFromPort();
            } else {
              this.setState('hidden');
              this.peekTimer = peekDelaySec('decoyHide', this.timingKey, this.rangeTarget);
            }
          } else {
            this.setState('fire');
          }
        }
        break;
      case 'fire':
        break;
      case 'hit':
        this.telegraph -= dt;
        if (this.telegraph <= 0 && this.alive) {
          if (this.rangeTarget) {
            this.retireFromPort();
          } else {
            this.setState('hidden');
            this.peekTimer = peekDelaySec('afterHit', this.timingKey, this.rangeTarget);
          }
        }
        break;
    }
  }

  /** Remove from play so the painted window stays empty — no ghost under the next peek. */
  retireFromPort(): void {
    this.alive = false;
    this.peeksLeft = 0;
    this.hp = 0;
    this.state = 'hidden';
    this.exposed = false;
    this.body.alpha = 0;
    this.body.tint = 0xffffff;
    this.view.visible = false;
    this.view.renderable = false;
    if (this.portMask) {
      this.view.mask = null;
      this.portMask.visible = false;
    }
  }

  consumeFire(): boolean {
    if (this.state !== 'fire') return false;
    if (this.rangeTarget) {
      // Shot fired from this port — leave it empty (no second pop-up)
      this.retireFromPort();
      return true;
    }
    this.setState('hidden');
    this.peekTimer = peekDelaySec('afterFire', this.timingKey, this.rangeTarget);
    return true;
  }

  hitTest(
    nx: number,
    ny: number,
    screenW: number,
    screenH: number,
    pierce: boolean,
  ): {
    hit: boolean;
    headshot: boolean;
    weakPoint: boolean;
    throughCover: boolean;
    civilianHit?: boolean;
  } {
    if (!this.alive) {
      return { hit: false, headshot: false, weakPoint: false, throughCover: false };
    }
    if (!this.exposed && !pierce) {
      return { hit: false, headshot: false, weakPoint: false, throughCover: false };
    }

    const ax = nx * screenW;
    const ay = ny * screenH;
    // Hitboxes track painted sprite height (cover peeks are shorter silhouettes)
    const visual = this.displayHeight * this.baseScale;
    const tight = this.coverSlot || this.rangeTarget;
    // Range peeks are small silhouettes — slightly wider than Dust cover slots
    // Range peeks: slightly generous so aiming at the dark port still registers
    const hw = visual * (this.rangeTarget ? 0.36 : tight ? 0.2 : 0.32);
    const hh = visual * (this.rangeTarget ? 0.5 : tight ? 0.34 : 0.48);
    const cx = this.view.x;
    const cy = this.view.y - visual * (this.rangeTarget ? 0.48 : tight ? 0.4 : 0.12);
    const throughCover = !this.exposed && pierce;

    // Hostage: civilian stands to the visual LEFT of taker (sprite flipped)
    if (this.archetype === 'hostageTaker') {
      const civCx = cx - visual * 0.28;
      const civHw = visual * 0.22;
      const civHh = visual * 0.42;
      if (Math.abs(ax - civCx) < civHw && Math.abs(ay - cy) < civHh) {
        return {
          hit: false,
          headshot: false,
          weakPoint: false,
          throughCover: false,
          civilianHit: true,
        };
      }
      const takerHw = visual * 0.26;
      const inTaker = Math.abs(ax - cx) < takerHw && Math.abs(ay - cy) < hh;
      if (!inTaker) {
        return { hit: false, headshot: false, weakPoint: false, throughCover: false };
      }
      const headshot = ay < cy - hh * 0.35;
      return { hit: true, headshot, weakPoint: headshot || ay < cy - hh * 0.12, throughCover };
    }

    if (this.config.hasShield && !pierce && !throughCover) {
      const weak =
        this.config.hasWeakPoint &&
        Math.hypot(ax - (cx + visual * 0.08), ay - (cy + visual * 0.02)) < visual * 0.12;
      if (!weak) {
        const inShield =
          Math.abs(ax - (cx - visual * 0.12)) < hw * 0.75 && Math.abs(ay - cy) < hh;
        if (inShield) return { hit: false, headshot: false, weakPoint: false, throughCover: false };
      }
      if (weak) return { hit: true, headshot: false, weakPoint: true, throughCover };
    }

    const inBody = Math.abs(ax - cx) < hw && Math.abs(ay - cy) < hh;
    if (!inBody) return { hit: false, headshot: false, weakPoint: false, throughCover: false };

    const headshot = ay < cy - hh * 0.35;
    const weakPoint =
      this.config.hasWeakPoint &&
      Math.hypot(ax - (cx + visual * 0.06), ay - (cy + visual * 0.02)) < visual * 0.1;

    return { hit: true, headshot, weakPoint, throughCover };
  }

  applyDamage(amount: number, headshot: boolean, weakPoint: boolean): HitResult {
    let dmg = amount;
    if (headshot || weakPoint) dmg = Math.max(dmg, this.hp);
    this.hp -= dmg;
    const killed = this.hp <= 0;
    if (killed) {
      this.alive = false;
      if (this.rangeTarget) {
        this.retireFromPort();
      } else {
        this.setState('dead');
      }
    } else {
      this.setState('hit');
      this.telegraph = 0.35;
    }
    return {
      killed,
      headshot,
      weakPoint,
      throughCover: false,
      moving: this.config.moves && this.exposed,
      noScope: false,
      doubleKill: false,
      environmental: false,
      archetype: this.archetype,
      enemyId: this.id,
    };
  }

  startPeekSoon(delay = 0.5): void {
    this.peekTimer = delay;
    this.setState('hidden');
  }
}

export function createEnemyFromArchetype(
  archetype: EnemyArchetype,
  config: EnemyConfig,
  slot: number,
  depth: number,
  width: number,
  height: number,
  priority?: boolean,
  coverSlot?: CoverSlotId | null,
  useDustCover = false,
  biomeId?: string,
  timingKey = 0,
  waveIndex = 0,
  spawnIndex = 0,
  propVariant?: (typeof DECOY_PROP_VARIANTS)[number],
  alienVariant?: 'outlaw' | 'brute',
): EnemyEntity {
  let x: number;
  let y: number;
  let resolvedDepth = depth;
  let displayHeight = 180 * (config.scale ?? 1);
  let resolvedCover: CoverSlotId | null = null;

  const hall = biomeId ? getRangeHall(biomeId) : null;
  let portMask: { x: number; y: number; w: number; h: number; shape?: 'round' | 'ellipse' } | null =
    null;
  if (hall) {
    const layout = layoutForPort(hall, slot, width, height);
    x = layout.x;
    y = layout.y;
    resolvedDepth = layout.depth;
    displayHeight = layout.displayHeight * (config.scale ?? 1);
    portMask = portLocalBounds(hall, slot, width, height);
  } else if (useDustCover || coverSlot) {
    resolvedCover = resolveCoverSlot(archetype, coverSlot, slot);
    const layout = layoutForSlot(resolvedCover, width, height);
    x = layout.x;
    y = layout.y;
    resolvedDepth = layout.depth;
    displayHeight = layout.displayHeight * (config.scale ?? 1);
  } else {
    const slots = 7;
    x = width * (0.16 + (slot % slots) * (0.68 / (slots - 1)));
    // Boots on the painted street band (keyart vanishing point)
    y = height * (0.7 + depth * 0.14);
  }

  return new EnemyEntity({
    id: `${archetype}-${resolvedCover ?? slot}-w${waveIndex}s${spawnIndex}`,
    archetype,
    config: config ?? ENEMIES[archetype],
    slot,
    depth: resolvedDepth,
    coverSlot: resolvedCover,
    rangeTarget: !!hall,
    propIndex:
      archetype === 'decoy'
        ? propVariant
          ? Math.max(0, DECOY_PROP_VARIANTS.indexOf(propVariant))
          : propIndexForHall(biomeId ?? '', timingKey)
        : archetype === 'alien'
          ? alienVariant === 'brute'
            ? 1
            : 0
          : 0,
    priority,
    x,
    y,
    displayHeight,
    timingKey,
    portMask,
  });
}
