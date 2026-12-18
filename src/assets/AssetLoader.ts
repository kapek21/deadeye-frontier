import { Assets, Texture, Sprite, Container } from 'pixi.js';
import type { CoverSlotId, EnemyArchetype } from '../types/game';
import { ARCHETYPE_COVER_SLOTS, COVER_SLOT_IDS } from '../environment/CoverSlots';
import type { AnimName } from './animations';

export const ARCHETYPE_FOLDER: Record<EnemyArchetype, string> = {
  grunt: 'outlaw_grunt',
  bomber: 'bottle_bomber',
  shield: 'shield_drifter',
  rooftopSniper: 'rooftop_sniper',
  runner: 'runner_flanker',
  hostageTaker: 'hostage_taker',
  heavy: 'heavy_brute',
  trickShooter: 'trick_shooter',
  curveDuelist: 'curve_duelist',
  boss: 'miniboss_bounty',
  alien: 'xeno_outlaw',
  decoy: 'prop_jug',
};

/** Gallery bystander props (Pack06) — never people. */
export const DECOY_PROP_FILES = ['prop_jug', 'prop_balloon', 'prop_bottle', 'prop_can'] as const;

export type EnemyPose =
  | 'idle'
  | 'aim'
  | 'fire'
  | 'hit'
  | 'death'
  | 'run'
  | 'weakpoint_exposed'
  | 'peek';

export const BIOME_KEYART: Record<string, string> = {
  'range-bureau': 'pack06/halls/range_bureau.jpg',
  'range-saloon': 'pack06/halls/range_saloon.jpg',
  'range-mine': 'pack06/halls/range_mine.jpg',
  'range-carnival': 'pack06/halls/range_carnival.jpg',
  'range-vault': 'pack06/halls/range_vault.jpg',
  'dust-town': 'biomes/dusttown.jpg',
  saloon: 'biomes/saloon_riot_interior/biome_saloon_riot_interior_keyart.jpg',
  canyon: 'biomes/canyon.jpg',
  train: 'biomes/train.jpg',
  riverboat: 'biomes/riverboat_siege/biome_riverboat_siege_keyart.jpg',
  mine: 'biomes/mine_entrance_standoff/biome_mine_entrance_standoff_keyart.jpg',
  fort: 'biomes/abandoned_fort_defense/biome_abandoned_fort_defense_keyart.jpg',
  festival: 'biomes/night_festival_raid/biome_night_festival_raid_keyart.jpg',
  'oil-yard': 'biomes/desert_oil_yard/biome_desert_oil_yard_keyart.jpg',
  'ghost-town': 'biomes/ghosttown.jpg',
};

export const LAYERED_BIOMES = ['dust-town', 'canyon'] as const;

const BASE = `${import.meta.env.BASE_URL}assets/lovable/`.replace(/([^:])\/\//g, '$1/');
const P4 = `${BASE}pack04/`;
const P5 = `${BASE}pack05/`;
const P6 = `${BASE}pack06/`;

/** Pack05 cover-slot peek/aim: pack05/enemies/{folder}_{slot}_{pose}.png */
function pack05Enemy(folder: string, slot: CoverSlotId, pose: 'peek' | 'aim'): string {
  return `${P5}enemies/${folder}_${slot}_${pose}.png`;
}

function pack05Civilian(slot: CoverSlotId, pose: 'fear'): string {
  return `${P5}enemies/civilian_npc_${slot}_${pose}.png`;
}

/** Pack06 alien art stems — propIndex 0 = outlaw, 1 = brute. */
export const ALIEN_VARIANT_FILES = ['xeno_outlaw', 'xeno_brute'] as const;

/** Pack06 range targets: pack06/targets/{alien|decoy}/{variant}_{peek|aim}.png */
function pack06TargetVariant(archetype: EnemyArchetype, propIndex = 0): string | null {
  if (archetype === 'alien') {
    return ALIEN_VARIANT_FILES[propIndex % ALIEN_VARIANT_FILES.length] ?? 'xeno_outlaw';
  }
  if (archetype === 'boss') return 'xeno_brute';
  if (archetype === 'decoy') {
    return DECOY_PROP_FILES[propIndex % DECOY_PROP_FILES.length] ?? 'prop_jug';
  }
  return null;
}

function pack06TargetKind(archetype: EnemyArchetype): 'alien' | 'decoy' | null {
  if (archetype === 'alien' || archetype === 'boss') return 'alien';
  if (archetype === 'decoy') return 'decoy';
  return null;
}

function pack06Target(
  archetype: EnemyArchetype,
  pose: 'peek' | 'aim',
  propIndex = 0,
): string | null {
  const kind = pack06TargetKind(archetype);
  const variant = pack06TargetVariant(archetype, propIndex);
  if (!kind || !variant) return null;
  return `${P6}targets/${kind}/${variant}_${pose}.png`;
}

/** Pack04 painted flat files (preferred for non-slot poses). */
function pack04Enemy(folder: string, pose: EnemyPose): string | null {
  if (pose === 'peek') return `${P4}enemy_${folder}_idle.png`;
  if (pose === 'run') return `${P4}enemy_${folder}_run.png`;
  if (pose === 'weakpoint_exposed') return `${P4}enemy_${folder}_weakpoint.png`;
  if (pose === 'hit' || pose === 'death') return null; // pack04 has no hit/death yet
  return `${P4}enemy_${folder}_${pose}.png`;
}

function legacyEnemyPath(folder: string, pose: EnemyPose): string {
  if (pose === 'peek') {
    return `${BASE}enemies/${folder}/idle/enemy_${folder}_idle_0.png`;
  }
  if (pose === 'run') {
    return `${BASE}enemies/${folder}/run_key/enemy_${folder}_run_0.png`;
  }
  if (pose === 'weakpoint_exposed') {
    return `${BASE}enemies/${folder}/weakpoint_exposed/enemy_${folder}_weakpoint_exposed_0.png`;
  }
  return `${BASE}enemies/${folder}/${pose}/enemy_${folder}_${pose}_0.png`;
}

function pack04Hero(pose: string): string | null {
  if (pose === 'recoil' || pose === 'hit') return null;
  return `${P4}hero_vance_${pose}.png`;
}

function legacyHeroPath(pose: string): string {
  return `${BASE}heroes/vance/hero_vance_${pose}_0.png`;
}

function dustLayer(piece: string): string {
  return `${BASE}biomes/dust_town/layers/biome_dusttown_${piece}.png`;
}

function canyonLayer(piece: string): string {
  return `${BASE}biomes/canyon/layers/biome_canyon_${piece}.png`;
}

const PACK04_PROPS: Record<string, string> = {
  cover_crate: 'prop_crate_front.png',
  cover_barrel: 'prop_barrel_side.png',
  cover_wagon: 'prop_wagon_angled.png',
  cover_rock: 'prop_sandbag_low.png',
  destructible_powder_keg: 'prop_powder_keg.png',
  prop_porch_post: 'prop_porch_post.png',
  prop_water_trough: 'prop_water_trough.png',
  prop_sandbag_low: 'prop_sandbag_low.png',
};

/**
 * Loads packs 01–06. Pack06 range targets + halls; Pack05 cover peeks; Pack04 fallbacks.
 */
export class AssetLoader {
  ready = false;
  usingPlaceholders = true;
  private textures = new Map<string, Texture>();

  async load(): Promise<void> {
    if (this.ready) return;

    const urls = new Set<string>();

    // Pack06-only archetypes (range targets) have peek/aim under pack06/targets —
    // never request missing pack04 / enemies/{folder} legacy paths (those 404 in prod).
    const PACK06_ONLY = new Set<EnemyArchetype>(['alien', 'decoy']);

    for (const [archetype, folder] of Object.entries(ARCHETYPE_FOLDER) as [
      EnemyArchetype,
      string,
    ][]) {
      if (PACK06_ONLY.has(archetype)) continue;
      for (const pose of ['idle', 'aim', 'fire', 'hit', 'death', 'peek'] as EnemyPose[]) {
        const p4 = pack04Enemy(folder, pose);
        if (p4) urls.add(p4);
        urls.add(legacyEnemyPath(folder, pose));
      }
    }
    urls.add(pack04Enemy('runner_flanker', 'run')!);
    urls.add(legacyEnemyPath('runner_flanker', 'run'));
    urls.add(pack04Enemy('shield_drifter', 'weakpoint_exposed')!);
    urls.add(legacyEnemyPath('shield_drifter', 'weakpoint_exposed'));
    urls.add(`${P4}enemy_civilian_npc_idle.png`);
    urls.add(`${P4}enemy_civilian_npc_fear.png`);
    urls.add(`${BASE}enemies/civilian_npc/idle/enemy_civilian_npc_idle_0.png`);
    urls.add(`${BASE}enemies/civilian_npc/fear/enemy_civilian_npc_fear_0.png`);

    // Pack05 cover-slot peeks + aims + civilian fear peeks
    for (const [archetype, slots] of Object.entries(ARCHETYPE_COVER_SLOTS) as [
      EnemyArchetype,
      CoverSlotId[],
    ][]) {
      const folder = ARCHETYPE_FOLDER[archetype];
      for (const slot of slots) {
        urls.add(pack05Enemy(folder, slot, 'peek'));
        urls.add(pack05Enemy(folder, slot, 'aim'));
      }
    }
    for (const slot of ['porch_right', 'window_mid'] as CoverSlotId[]) {
      urls.add(pack05Civilian(slot, 'fear'));
    }
    for (const id of COVER_SLOT_IDS) {
      urls.add(`${P5}slots/slot_${id}.png`);
    }
    urls.add(`${P5}ref/biome_dusttown_empty_stage.jpg`);

    // Pack06 Black Star Bureau halls + range targets
    for (const hall of ['bureau', 'saloon', 'mine', 'carnival', 'vault']) {
      urls.add(`${P6}halls/range_${hall}.jpg`);
    }
    for (const pose of ['peek', 'aim'] as const) {
      urls.add(`${P6}targets/alien/xeno_outlaw_${pose}.png`);
      urls.add(`${P6}targets/alien/xeno_brute_${pose}.png`);
      for (const prop of DECOY_PROP_FILES) {
        urls.add(`${P6}targets/decoy/${prop}_${pose}.png`);
      }
    }

    for (const pose of ['idle', 'fire', 'recoil', 'hit', 'scope']) {
      const p4 = pack04Hero(pose);
      if (p4) urls.add(p4);
      urls.add(legacyHeroPath(pose));
    }

    urls.add(`${P4}biome_dusttown_keyart_v2.jpg`);
    for (const rel of Object.values(BIOME_KEYART)) urls.add(BASE + rel);

    for (const file of Object.values(PACK04_PROPS)) urls.add(P4 + file);
    for (const piece of [
      'far_sky',
      'mid_buildings',
      'near_ground',
      'cover_crate',
      'cover_barrel',
      'cover_wagon',
      'destructible_powder_keg',
      'hazard_hanging_lamp',
      'hazard_rope',
    ]) {
      urls.add(dustLayer(piece));
    }
    for (const piece of [
      'far_sky',
      'mid_terrain',
      'near_ground',
      'cover_rock',
      'cover_crate',
      'cover_barrel',
      'destructible_powder_keg',
      'hazard_hanging_lamp',
    ]) {
      urls.add(canyonLayer(piece));
    }

    urls.add(`${P4}crosshair_iron_sights.png`);
    urls.add(`${P4}scope_reticle_painted.png`);

    for (const name of [
      'ui/crosshair_default.svg',
      'ui/scope_reticle_v1.svg',
      'ui/scope_reticle_v2.svg',
      'ui/scope_vignette_mask.svg',
      'ui/hp_heart_full.svg',
      'ui/hp_heart_empty.svg',
      'ui/powerup_slot_empty.svg',
      'ui/powerup_slot_ready.svg',
      'vfx/muzzle_0.svg',
      'vfx/muzzle_1.svg',
      'vfx/muzzle_2.svg',
      'vfx/muzzle_3.svg',
      'vfx/hit_impact_0.svg',
      'vfx/hit_impact_1.svg',
      'vfx/hit_impact_2.svg',
      'vfx/env_explosion_0.svg',
      'vfx/env_explosion_1.svg',
      'vfx/env_explosion_2.svg',
      'vfx/env_explosion_3.svg',
      'vfx/powder_smoke_0.svg',
      'vfx/powder_smoke_1.svg',
      'vfx/powder_smoke_2.svg',
      'vfx/powder_smoke_3.svg',
      'powerups/deadeye_focus.svg',
      'powerups/piercing_round.svg',
      'powerups/marked_targets.svg',
      'powerups/quick_reload.svg',
      'powerups/ricochet_coin.svg',
      'powerups/shock_flask.svg',
      'powerups/lucky_charm.svg',
      'powerups/bounty_frenzy.svg',
    ]) {
      urls.add(BASE + name);
    }

    let loaded = 0;
    await Promise.all(
      [...urls].map(async (url) => {
        try {
          const tex = (await Assets.load(url)) as Texture;
          this.textures.set(url, tex);
          loaded += 1;
        } catch {
          /* optional */
        }
      }),
    );

    this.usingPlaceholders = loaded < 20;
    this.ready = true;
  }

  get(url: string): Texture | undefined {
    return this.textures.get(url);
  }

  private first(...urls: (string | null | undefined)[]): Texture | undefined {
    for (const u of urls) {
      if (!u) continue;
      const t = this.textures.get(u);
      if (t) return t;
    }
    return undefined;
  }

  enemyPose(archetype: EnemyArchetype, pose: EnemyPose): Texture | undefined {
    const folder = ARCHETYPE_FOLDER[archetype];
    return this.first(pack04Enemy(folder, pose), legacyEnemyPath(folder, pose));
  }

  /** Pack06 training-range target (alien / prop bystander / brute). */
  rangePose(
    archetype: EnemyArchetype,
    pose: 'peek' | 'aim',
    propIndex = 0,
  ): Texture | undefined {
    const primary = pack06Target(archetype, pose, propIndex);
    const fallback =
      archetype === 'decoy' && propIndex !== 0 ? pack06Target(archetype, pose, 0) : null;
    return this.first(primary, fallback);
  }

  hasRangePose(archetype: EnemyArchetype): boolean {
    return !!this.rangePose(archetype, 'peek') || !!this.rangePose(archetype, 'aim');
  }

  /** Pack05 cover-slot texture when available; otherwise null. */
  coverPose(
    archetype: EnemyArchetype,
    slot: CoverSlotId,
    pose: 'peek' | 'aim',
  ): Texture | undefined {
    const folder = ARCHETYPE_FOLDER[archetype];
    return this.get(pack05Enemy(folder, slot, pose));
  }

  hasCoverPose(archetype: EnemyArchetype, slot: CoverSlotId): boolean {
    return !!this.coverPose(archetype, slot, 'peek') || !!this.coverPose(archetype, slot, 'aim');
  }

  civilianPose(pose: 'idle' | 'fear', coverSlot?: CoverSlotId): Texture | undefined {
    if (pose === 'fear' && coverSlot) {
      const p5 = this.get(pack05Civilian(coverSlot, 'fear'));
      if (p5) return p5;
    }
    return this.first(
      `${P4}enemy_civilian_npc_${pose}.png`,
      `${BASE}enemies/civilian_npc/${pose}/enemy_civilian_npc_${pose}_0.png`,
    );
  }

  enemyAnimTexture(
    archetype: EnemyArchetype,
    anim: AnimName,
    opts?: { weakpoint?: boolean; coverSlot?: CoverSlotId; rangeTarget?: boolean; propIndex?: number },
  ): Texture | undefined {
    if (opts?.weakpoint && archetype === 'shield') {
      return this.enemyPose('shield', 'weakpoint_exposed') ?? this.enemyPose('shield', 'idle');
    }
    if (opts?.rangeTarget && this.hasRangePose(archetype)) {
      const pi = opts.propIndex ?? 0;
      if (anim === 'peek' || anim === 'idle') {
        return this.rangePose(archetype, 'peek', pi) ?? this.rangePose(archetype, 'aim', pi);
      }
      if (anim === 'aim' || anim === 'fire' || anim === 'hit' || anim === 'death' || anim === 'run') {
        return this.rangePose(archetype, 'aim', pi) ?? this.rangePose(archetype, 'peek', pi);
      }
    }
    const slot = opts?.coverSlot;
    if (slot) {
      if (anim === 'peek' || anim === 'idle') {
        return (
          this.coverPose(archetype, slot, 'peek') ??
          this.coverPose(archetype, slot, 'aim') ??
          this.enemyPose(archetype, 'idle')
        );
      }
      if (anim === 'aim' || anim === 'fire') {
        return (
          this.coverPose(archetype, slot, 'aim') ??
          this.coverPose(archetype, slot, 'peek') ??
          this.enemyPose(archetype, 'aim')
        );
      }
      // hit/death/run: keep slot aim so silhouette stays in cover
      if (anim === 'hit' || anim === 'death' || anim === 'run') {
        return (
          this.coverPose(archetype, slot, 'aim') ??
          this.coverPose(archetype, slot, 'peek') ??
          this.enemyPose(archetype, anim === 'run' ? 'run' : 'idle')
        );
      }
    }
    const map: Record<AnimName, EnemyPose> = {
      idle: 'idle',
      peek: 'peek',
      aim: 'aim',
      fire: 'fire',
      hit: 'hit',
      death: 'death',
      run: 'run',
    };
    const pose = map[anim];
    return (
      this.enemyPose(archetype, pose) ??
      this.enemyPose(archetype, 'idle') ??
      this.enemyPose(archetype, 'fire')
    );
  }

  heroPose(pose: 'idle' | 'fire' | 'recoil' | 'hit' | 'scope'): Texture | undefined {
    return this.first(pack04Hero(pose), legacyHeroPath(pose));
  }

  biomeKeyart(biomeId: string): Texture | undefined {
    if (biomeId === 'dust-town' || biomeId === 'dust_town') {
      // Empty stage (no baked characters) — Pack05 peeks sit in cover slots
      return this.first(
        `${P5}ref/biome_dusttown_empty_stage.jpg`,
        BASE + BIOME_KEYART['dust-town'],
        `${P4}biome_dusttown_keyart_v2.jpg`,
      );
    }
    if (biomeId.startsWith('range-')) {
      const hall = biomeId.replace('range-', '');
      return this.first(
        `${P6}halls/range_${hall}.jpg`,
        BASE + (BIOME_KEYART[biomeId] ?? ''),
      );
    }
    const rel = BIOME_KEYART[biomeId];
    return rel ? this.get(BASE + rel) : undefined;
  }

  biomeLayer(biomeId: string, piece: string): Texture | undefined {
    const prop = PACK04_PROPS[piece];
    if (prop) {
      const painted = this.get(P4 + prop);
      if (painted) return painted;
    }
    if (biomeId === 'dust-town' || biomeId === 'dust_town') return this.get(dustLayer(piece));
    if (biomeId === 'canyon') return this.get(canyonLayer(piece));
    return undefined;
  }

  pack04Prop(name: string): Texture | undefined {
    return this.get(P4 + name);
  }

  hasLayeredBiome(biomeId: string): boolean {
    return (LAYERED_BIOMES as readonly string[]).includes(biomeId);
  }

  powerup(name: string): Texture | undefined {
    return this.get(`${BASE}powerups/${name}.svg`);
  }

  ui(name: string): Texture | undefined {
    // Pack04 "iron sights" is a modern holosight — wrong for Western. Prefer SVG / procedural.
    if (name === 'crosshair_default' || name === 'crosshair_iron_sights') {
      return this.get(`${BASE}ui/crosshair_default.svg`);
    }
    if (name === 'scope_reticle_v1' || name === 'scope_reticle_painted') {
      return this.first(`${P4}scope_reticle_painted.png`, `${BASE}ui/scope_reticle_v1.svg`);
    }
    return this.get(`${BASE}ui/${name}.svg`);
  }

  vfx(name: string): Texture | undefined {
    return this.get(`${BASE}vfx/${name}.svg`);
  }

  makeEnemySprite(
    archetype: EnemyArchetype,
    displayHeight = 200,
    coverSlot?: CoverSlotId,
    opts?: { rangeTarget?: boolean; propIndex?: number },
  ): Container {
    const root = new Container();
    const range = !!opts?.rangeTarget;
    const pi = opts?.propIndex ?? 0;
    const idle = range
      ? (this.rangePose(archetype, 'peek', pi) ?? this.rangePose(archetype, 'aim', pi))
      : coverSlot
        ? (this.coverPose(archetype, coverSlot, 'peek') ??
          this.coverPose(archetype, coverSlot, 'aim') ??
          this.enemyPose(archetype, 'idle'))
        : this.enemyPose(archetype, 'idle');
    if (!idle) return root;
    const sprite = new Sprite(idle);
    // Cover / range peeks: base of canvas = port/cover lip. Full-body: boots.
    // Range peeks: feet sit on the painted sill (slightly above canvas bottom)
    sprite.anchor.set(0.5, range ? 0.96 : coverSlot ? 0.92 : 0.85);
    const srcH = idle.height || 768;
    const scale = displayHeight / srcH;
    sprite.scale.set(scale);
    // Pack04 full-bodies face away until flipped; Pack05/06 peeks already face camera.
    if (!coverSlot && !range) sprite.scale.x *= -1;
    root.addChild(sprite);
    (root as Container & { sprite?: Sprite }).sprite = sprite;
    return root;
  }
}

export const assetLoader = new AssetLoader();
