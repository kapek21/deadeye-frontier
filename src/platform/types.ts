export type PlatformMode = 'bos' | 'standalone' | 'metabot';

export interface LaunchError {
  code: string;
  title: string;
  message: string;
}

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
