import { MISSIONS, getMission } from '../data/missions';
import { DECOY_PROP_VARIANTS, type DecoyPropVariant } from '../data/enemies';
import type { MissionConfig, ScoreBreakdown } from '../types/game';
import { rankForScore } from '../data/meta';

/** Full Bureau exam — one playthrough walks every hall. */
export const RANGE_EXAM_MISSION_IDS = [
  'range-01-bureau',
  'range-02-saloon',
  'range-03-mine',
  'range-04-carnival',
  'range-05-vault',
] as const;

export type RangeExamMissionId = (typeof RANGE_EXAM_MISSION_IDS)[number];

export const RANGE_EXAM_CAMPAIGN_ID = 'black-star-exam';

/** Preferred bystander props per hall (variety within a run). */
export const HALL_PROP_BIAS: Record<string, DecoyPropVariant[]> = {
  'range-bureau': ['prop_jug', 'prop_balloon'],
  'range-saloon': ['prop_bottle', 'prop_jug'],
  'range-mine': ['prop_can', 'prop_bottle'],
  'range-carnival': ['prop_balloon', 'prop_can'],
  'range-vault': ['prop_jug', 'prop_bottle', 'prop_balloon', 'prop_can'],
};

export function isRangeExamMission(id: string): boolean {
  return (RANGE_EXAM_MISSION_IDS as readonly string[]).includes(id);
}

export function rangeExamIndex(missionId: string): number {
  return RANGE_EXAM_MISSION_IDS.indexOf(missionId as RangeExamMissionId);
}

export function rangeExamMissionAt(index: number): MissionConfig {
  const id = RANGE_EXAM_MISSION_IDS[index];
  if (!id) throw new Error(`Range exam hall ${index} out of range`);
  const base = getMission(id) ?? MISSIONS.find((m) => m.id === id);
  if (!base) throw new Error(`Missing range exam mission ${id}`);
  const total = RANGE_EXAM_MISSION_IDS.length;
  return {
    ...base,
    name: `Hall ${index + 1}/${total} · ${base.name.replace(/^L\d+\s*·\s*/, '')}`,
    campaign: {
      id: RANGE_EXAM_CAMPAIGN_ID,
      index,
      total,
      hallName: base.name.replace(/^L\d+\s*·\s*/, ''),
    },
  };
}

export function nextRangeExamMission(currentId: string): MissionConfig | null {
  const i = rangeExamIndex(currentId);
  if (i < 0 || i + 1 >= RANGE_EXAM_MISSION_IDS.length) return null;
  return rangeExamMissionAt(i + 1);
}

export function emptyScoreBreakdown(): ScoreBreakdown {
  return {
    base: 0,
    precision: 0,
    tempo: 0,
    combo: 0,
    objective: 0,
    total: 0,
    accuracy: 0,
    headshotRate: 0,
    damageTaken: 0,
    clearTimeSec: 0,
    noDamage: true,
    rank: rankForScore(0),
  };
}

/** Merge per-hall results into a campaign total (for final poster / BoS). */
export function mergeScoreBreakdowns(parts: ScoreBreakdown[]): ScoreBreakdown {
  if (parts.length === 0) return emptyScoreBreakdown();
  const base = parts.reduce((s, p) => s + p.base, 0);
  const precision = parts.reduce((s, p) => s + p.precision, 0);
  const tempo = parts.reduce((s, p) => s + p.tempo, 0);
  const combo = parts.reduce((s, p) => s + p.combo, 0);
  const objective = parts.reduce((s, p) => s + p.objective, 0);
  const total = base + precision + tempo + combo + objective;
  const clearTimeSec = parts.reduce((s, p) => s + p.clearTimeSec, 0);
  const damageTaken = parts.reduce((s, p) => s + p.damageTaken, 0);
  // Weighted accuracy / HS by shots proxy (use equal weight if no shots tracked)
  const accuracy =
    parts.reduce((s, p) => s + p.accuracy, 0) / parts.length;
  const headshotRate =
    parts.reduce((s, p) => s + p.headshotRate, 0) / parts.length;
  return {
    base,
    precision,
    tempo,
    combo,
    objective,
    total,
    accuracy,
    headshotRate,
    damageTaken,
    clearTimeSec,
    noDamage: damageTaken <= 0,
    rank: rankForScore(total),
  };
}

export function propIndexForHall(biomeId: string, timingKey: number): number {
  const bias = HALL_PROP_BIAS[biomeId];
  if (!bias?.length) return Math.abs(timingKey) % DECOY_PROP_VARIANTS.length;
  const pick = bias[Math.abs(timingKey) % bias.length]!;
  const idx = DECOY_PROP_VARIANTS.indexOf(pick);
  return idx >= 0 ? idx : 0;
}
