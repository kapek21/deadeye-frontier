import { BOS_MIN_SCORE_INTERVAL_SECONDS } from './bos-contract.js';
import type { JournalMove } from './suspect.js';

export class SessionThrottle {
  private readonly lastPartialMs = new Map<string, number>();
  private readonly closed = new Set<string>();
  private readonly lastScore = new Map<string, number>();
  private readonly journals = new Map<string, JournalMove[]>();
  private readonly usedPlayTokens = new Set<string>();
  private readonly minIntervalMs: number;

  constructor(minIntervalSeconds: number = BOS_MIN_SCORE_INTERVAL_SECONDS) {
    this.minIntervalMs = minIntervalSeconds * 1000;
  }

  canSendPartial(session: string, nowMs: number = Date.now()): { allowed: boolean; retryAfterSeconds: number } {
    const last = this.lastPartialMs.get(session);
    if (last === undefined) return { allowed: true, retryAfterSeconds: 0 };
    const elapsed = nowMs - last;
    if (elapsed >= this.minIntervalMs) return { allowed: true, retryAfterSeconds: 0 };
    return { allowed: false, retryAfterSeconds: Math.ceil((this.minIntervalMs - elapsed) / 1000) };
  }

  recordPartialSent(session: string, nowMs: number = Date.now()): void {
    this.lastPartialMs.set(session, nowMs);
  }

  recordScore(session: string, score: number): void {
    this.lastScore.set(session, score);
  }

  previousScore(session: string): number | undefined {
    return this.lastScore.get(session);
  }

  appendMoves(session: string, moves: JournalMove[]): void {
    const prev = this.journals.get(session) ?? [];
    const next = prev.concat(moves);
    // Cap memory: keep last 2000
    this.journals.set(session, next.length > 2000 ? next.slice(-2000) : next);
  }

  journal(session: string): JournalMove[] | undefined {
    return this.journals.get(session);
  }

  markPlayTokenUsed(playToken: string): boolean {
    if (this.usedPlayTokens.has(playToken)) return false;
    this.usedPlayTokens.add(playToken);
    return true;
  }

  isPlayTokenUsed(playToken: string): boolean {
    return this.usedPlayTokens.has(playToken);
  }

  markClosed(session: string): void {
    this.closed.add(session);
    this.lastPartialMs.delete(session);
  }

  isClosed(session: string): boolean {
    return this.closed.has(session);
  }

  sweep(maxAgeMs: number, nowMs: number = Date.now()): void {
    for (const [session, ts] of this.lastPartialMs) {
      if (nowMs - ts > maxAgeMs) this.lastPartialMs.delete(session);
    }
  }
}
