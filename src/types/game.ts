export type MissionType =
  | 'eliminate'
  | 'priority'
  | 'hostage'
  | 'defense'
  | 'moving'
  | 'curve'
  | 'advance'
  | 'range';

export type EnemyArchetype =
  | 'grunt'
  | 'bomber'
  | 'shield'
  | 'rooftopSniper'
  | 'runner'
  | 'hostageTaker'
  | 'heavy'
  | 'trickShooter'
  | 'curveDuelist'
  | 'boss'
  /** Training-range hostile (MIB alien target) */
  | 'alien'
  /** Training-range bystander prop (jug / balloon / …) — do not shoot */
  | 'decoy';

export type PowerUpType =
  | 'focus'
  | 'pierce'
  | 'mark'
  | 'reload'
  | 'ricochet'
  | 'stun'
  | 'safety'
  | 'score';

export type RankId =
  | 'bronze_deputy'
  | 'silver_tracker'
  | 'golden_marshal'
  | 'legendary_bounty'
  | 'deadeye_immortal';

export interface MissionCampaignMeta {
  id: string;
  /** 0-based hall index within the exam. */
  index: number;
  total: number;
  hallName: string;
}

export interface MissionConfig {
  id: string;
  name: string;
  biome: string;
  missionType: MissionType;
  mode: 'diorama' | 'advance';
  targetCount: number;
  timeParSec: number;
  supportsLeaderboard: boolean;
  heroId: string;
  waves: EncounterWave[];
  description: string;
  /** Set when this mission is one turn of a multi-hall exam. */
  campaign?: MissionCampaignMeta;
}

export interface EncounterWave {
  id: string;
  enemies: WaveEnemy[];
  delayMs?: number;
}

export type CoverSlotId =
  | 'porch_left'
  | 'porch_right'
  | 'balcony_left'
  | 'balcony_right'
  | 'window_mid'
  | 'barrel_near'
  | 'alley_left'
  | 'wagon_right';

export interface WaveEnemy {
  archetype: EnemyArchetype;
  slot: number;
  depth: number;
  /** Dust Town Pack05 cover slot — preferred over numeric slot placement. */
  coverSlot?: CoverSlotId;
  priority?: boolean;
  hpOverride?: number;
  /** Gallery bystander prop file stem (jug / balloon / bottle / can). */
  propVariant?: 'prop_jug' | 'prop_balloon' | 'prop_bottle' | 'prop_can';
  /** Pack06 alien art — outlaw (default) or bulkier brute. */
  alienVariant?: 'outlaw' | 'brute';
}

export interface EnemyConfig {
  id: string;
  name: string;
  archetype: EnemyArchetype;
  hp: number;
  reactionTimeMs: number;
  coverPreference: number;
  threatValue: number;
  baseScore: number;
  color: number;
  scale: number;
  hasWeakPoint: boolean;
  hasShield: boolean;
  moves: boolean;
}

export interface PowerUpConfig {
  id: string;
  name: string;
  type: PowerUpType;
  durationMs?: number;
  charges?: number;
  unlockCondition: string;
  description: string;
}

export interface HeroConfig {
  id: string;
  name: string;
  title: string;
  passive: string;
  aimStability: number;
  scopeSpeed: number;
  comboBonus: number;
  powerCooldownMul: number;
  color: number;
}

export interface HitResult {
  killed: boolean;
  headshot: boolean;
  weakPoint: boolean;
  throughCover: boolean;
  moving: boolean;
  noScope: boolean;
  doubleKill: boolean;
  environmental: boolean;
  archetype: EnemyArchetype;
  enemyId: string;
}

export interface ScoreBreakdown {
  base: number;
  precision: number;
  tempo: number;
  combo: number;
  objective: number;
  total: number;
  accuracy: number;
  headshotRate: number;
  damageTaken: number;
  clearTimeSec: number;
  noDamage: boolean;
  rank: RankId;
}

export type MissionPhase =
  | 'intro'
  | 'playing'
  | 'paused'
  | 'cleared'
  | 'failed'
  | 'results';
