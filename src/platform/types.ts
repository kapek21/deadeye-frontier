export type PlatformMode = 'standalone' | 'metabot';

export interface RunMeta {
  won: boolean;
  maxCombo: number;
  kills: number;
  shotsFired: number;
  civiliansSaved: number;
  durationMs: number;
}

export type HostCommand =
  | { type: 'ROUND_START'; countdownSeconds?: number }
  | { type: 'TERMINATE'; reason: string };
