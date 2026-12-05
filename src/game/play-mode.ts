import type { MissionConfig } from '../types/game';
import { rangeExamMissionAt } from './campaign';

export type PlayMode = 'casual' | 'tournament';

/** Full Black Star exam (all halls) — used for MF / platform async 1v1. */
export const TOURNAMENT_MISSION_ID = 'range-01-bureau';

export function detectPlayMode(embedded: boolean): PlayMode {
  if (embedded) return 'tournament';
  const mode = new URLSearchParams(window.location.search).get('mode');
  return mode === 'casual' ? 'casual' : 'tournament';
}

/** Starts the Bureau exam at hall 1; App advances through remaining halls. */
export function tournamentMission(): MissionConfig {
  return rangeExamMissionAt(0);
}
