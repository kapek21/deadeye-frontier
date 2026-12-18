import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { log, shortSession } from './logger.js';

export interface JournalMove {
  seq: number;
  tMs: number;
  type: string;
  payload?: unknown;
}

export interface SuspectContext {
  gameSlug: string;
  session: string;
  score: number;
  finished: boolean;
  journal?: JournalMove[];
  playToken?: string;
  /** Soft max session length (ms); default 210s = 180s + skew */
  maxSessionMs?: number;
  /** Previous score seen for this session (partial), if any */
  previousScore?: number;
  /** True when this session already closed / finished once */
  alreadyFinished?: boolean;
}

export type SuspectReason =
  | 'missing_journal'
  | 'empty_journal'
  | 'score_without_gameplay'
  | 'session_time_overflow'
  | 'score_jump'
  | 'bad_seq'
  | 'duplicate_finished'
  | 'duplicate_play_token';

export interface SuspectVerdict {
  suspect: boolean;
  reasons: SuspectReason[];
}

const GAMEPLAY_TYPES = new Set([
  'session_start',
  'score_partial',
  'score_final',
]);

function isGameplayEvent(m: JournalMove): boolean {
  if (GAMEPLAY_TYPES.has(m.type)) return false;
  return true;
}

export function evaluateSuspect(ctx: SuspectContext): SuspectVerdict {
  const reasons: SuspectReason[] = [];
  const maxMs = ctx.maxSessionMs ?? 210_000;

  if (ctx.alreadyFinished && ctx.finished) {
    reasons.push('duplicate_finished');
  }

  if (ctx.finished) {
    if (ctx.journal === undefined) {
      reasons.push('missing_journal');
    } else if (ctx.journal.length === 0) {
      reasons.push('empty_journal');
    } else {
      const gameplay = ctx.journal.filter(isGameplayEvent);
      if (ctx.score > 0 && gameplay.length === 0) {
        reasons.push('score_without_gameplay');
      }

      let lastSeq = 0;
      let maxT = 0;
      for (const m of ctx.journal) {
        if (!Number.isFinite(m.seq) || m.seq < 1 || m.seq <= lastSeq) {
          reasons.push('bad_seq');
          break;
        }
        lastSeq = m.seq;
        if (typeof m.tMs === 'number' && m.tMs > maxT) maxT = m.tMs;
      }
      if (maxT > maxMs) {
        reasons.push('session_time_overflow');
      }
    }
  }

  if (
    ctx.previousScore !== undefined &&
    ctx.score > ctx.previousScore + Math.max(50_000, ctx.previousScore * 10)
  ) {
    reasons.push('score_jump');
  }

  return { suspect: reasons.length > 0, reasons: [...new Set(reasons)] };
}

export function writeSuspectLog(
  ctx: SuspectContext,
  verdict: SuspectVerdict,
  logsDir: string = join(process.cwd(), 'logs', 'suspect'),
): string {
  mkdirSync(logsDir, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const safeSession = ctx.session.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'session';
  const file = join(logsDir, `${ctx.gameSlug}-${safeSession}-${ts}.json`);
  const payload = {
    recordedAt: new Date().toISOString(),
    gameId: ctx.gameSlug,
    session: ctx.session,
    playToken: ctx.playToken ?? null,
    score: ctx.score,
    finished: ctx.finished,
    reasons: verdict.reasons,
    journalLength: ctx.journal?.length ?? 0,
    journal: ctx.journal ?? null,
  };
  writeFileSync(file, JSON.stringify(payload, null, 2), 'utf8');
  log.warn('suspect session logged', {
    game: ctx.gameSlug,
    session: shortSession(ctx.session),
    reasons: verdict.reasons,
    file,
  });
  return file;
}
