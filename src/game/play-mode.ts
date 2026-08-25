import { MISSIONS } from '../data/missions';
import type { MissionConfig } from '../types/game';

export type PlayMode = 'casual' | 'tournament';

/** Mission used for MF / platform async 1v1 — fixed script, no RNG. */
export const TOURNAMENT_MISSION_ID = 'range-01-bureau';

export function detectPlayMode(embedded: boolean): PlayMode {
  if (embedded) return 'tournament';
  const mode = new URLSearchParams(window.location.search).get('mode');
  return mode === 'casual' ? 'casual' : 'tournament';
}

export function tournamentMission(): MissionConfig {
  const m = MISSIONS.find((x) => x.id === TOURNAMENT_MISSION_ID);
  if (!m) throw new Error(`Tournament mission ${TOURNAMENT_MISSION_ID} not found`);
  return m;
}
