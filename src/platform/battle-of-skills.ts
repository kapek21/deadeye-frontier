// BattleOfSkills iframe-side adapter (studio scope — BOS-H4).
//
// Talks ONLY to our provider base (never BoS shared secret).
// - Client-score path (authoritative:false): POST /score with optional state.journal
// - Move path (when platform enables /move or authoritative:true): flush journal via POST /move
// See BOS-H4-CONTRACT.md

const BITBATLE_SCORE_EVENT = 'bitbatle.externalGame.score' as const;
const BITBATLE_FINISHED_EVENT = 'bitbatle.externalGame.finished' as const;
const MIN_PARTIAL_INTERVAL_MS = 3000;
const MAX_JOURNAL = 2000;
const MOVE_FLUSH_EVERY = 24;

export interface BosLaunchParams {
  session: string;
  integrationBaseUrl: string;
  gameId?: string;
  apiBaseUrl?: string;
}

export type BosDetection =
  | { kind: 'none' }
  | { kind: 'invalid'; missing: string[] }
  | { kind: 'launch'; params: BosLaunchParams };

export interface BosAuthorizeResult {
  allowed: boolean;
  username?: string;
  score?: number;
  finished?: boolean;
  reason?: string;
  playToken?: string;
  authoritative?: boolean;
  durationMs?: number;
}

/** One verified-play event for platform-side simulation (BOS-H4). */
export interface BosMoveEvent {
  seq: number;
  tMs: number;
  type: string;
  payload?: unknown;
}

function isHttpUrl(v: string | undefined): v is string {
  if (!v) return false;
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function detectBattleOfSkillsLaunch(search: string = window.location.search): BosDetection {
  const q = new URLSearchParams(search);
  const session = q.get('session') ?? undefined;
  const integrationBaseUrl = q.get('integrationBaseUrl') ?? undefined;
  const gameId = q.get('gameId') ?? undefined;
  const apiBaseUrl = q.get('apiBaseUrl') ?? undefined;

  if (!session && !integrationBaseUrl) return { kind: 'none' };

  const missing: string[] = [];
  if (!session) missing.push('session');
  if (!isHttpUrl(integrationBaseUrl)) missing.push('integrationBaseUrl');
  if (missing.length) return { kind: 'invalid', missing };

  return {
    kind: 'launch',
    params: {
      session: session!,
      integrationBaseUrl: integrationBaseUrl!,
      ...(gameId ? { gameId } : {}),
      ...(isHttpUrl(apiBaseUrl) ? { apiBaseUrl } : {}),
    },
  };
}

function bosGameSlug(): string {
  return (import.meta.env.VITE_BOS_GAME_SLUG as string | undefined)?.trim() ?? '';
}

function providerBaseUrl(): string {
  const raw = (import.meta.env.VITE_PROVIDER_BACKEND_URL as string | undefined)?.trim() ?? '';
  if (raw) return raw.replace(/\/$/, '');
  // Ceti Apache proxies /ST/api/ → ST provider. Empty env would 404 on static origin.
  return bosGameSlug() ? '/ST/api' : '';
}

export class BattleOfSkillsSession {
  private readonly base = providerBaseUrl();
  private readonly gameSlug = bosGameSlug();
  private closed = false;
  private lastPartialMs = 0;
  private inFlight = false;
  private playToken: string | null = null;
  private authoritative = false;
  private readonly startedAt = performance.now();
  private seq = 0;
  private journal: BosMoveEvent[] = [];
  private unsentFrom = 0;
  private moveEndpointMissing = false;

  constructor(private readonly params: BosLaunchParams) {}

  get isClosed(): boolean {
    return this.closed;
  }

  get attemptLocked(): boolean {
    return this.closed;
  }

  /** True when authorize reported authoritative scoring (platform computes result). */
  get isAuthoritative(): boolean {
    return this.authoritative;
  }

  lockAttempt(): void {
    this.closed = true;
  }

  /**
   * Append a gameplay event for platform verification / simulation.
   * Safe to call every input; flushed in batches to POST /move when available.
   */
  recordMove(type: string, payload?: unknown): void {
    if (this.closed) return;
    this.seq += 1;
    const ev: BosMoveEvent = {
      seq: this.seq,
      tMs: Math.max(0, Math.round(performance.now() - this.startedAt)),
      type,
      ...(payload !== undefined ? { payload } : {}),
    };
    this.journal.push(ev);
    if (this.journal.length > MAX_JOURNAL) {
      const drop = this.journal.length - MAX_JOURNAL;
      this.journal.splice(0, drop);
      this.unsentFrom = Math.max(0, this.unsentFrom - drop);
    }
    if (!this.moveEndpointMissing && this.journal.length - this.unsentFrom >= MOVE_FLUSH_EVERY) {
      void this.flushMoves();
    }
  }

  async authorize(): Promise<BosAuthorizeResult> {
    const url =
      `${this.base}/authorize?session=${encodeURIComponent(this.params.session)}` +
      `&integrationBaseUrl=${encodeURIComponent(this.params.integrationBaseUrl)}` +
      (this.gameSlug ? `&game=${encodeURIComponent(this.gameSlug)}` : '');
    try {
      const res = await fetch(url, { method: 'GET', headers: { Accept: 'application/json' } });
      const json = (await res.json().catch(() => ({}))) as BosAuthorizeResult & {
        error?: string;
        playToken?: string;
        authoritative?: boolean;
      };
      const reason = json?.reason ?? json?.error;
      if (typeof json?.allowed !== 'boolean') {
        return { allowed: false, reason: reason ?? 'authorize_failed' };
      }
      if (json.finished) this.closed = true;
      if (typeof json.playToken === 'string' && json.playToken) this.playToken = json.playToken;
      if (typeof json.authoritative === 'boolean') this.authoritative = json.authoritative;
      this.recordMove('session_start', {
        authoritative: this.authoritative,
        durationMs: json.durationMs ?? null,
      });
      return { ...json, ...(reason ? { reason } : {}) };
    } catch {
      return { allowed: false, reason: 'authorize_failed' };
    }
  }

  reportPartial(score: number): void {
    if (this.closed || this.inFlight) return;
    const now = Date.now();
    if (now - this.lastPartialMs < MIN_PARTIAL_INTERVAL_MS) return;
    this.lastPartialMs = now;
    this.recordMove('score_partial', { score: Math.max(0, Math.round(score)) });
    void this.send(score, false);
  }

  async reportFinal(score: number): Promise<void> {
    if (this.closed) return;
    this.recordMove('score_final', { score: Math.max(0, Math.round(score)) });
    await this.flushMoves();
    let accepted = false;
    // Retry final submit a few times for transient network/provider hiccups.
    for (let attempt = 0; attempt < 3 && !accepted; attempt += 1) {
      accepted = await this.send(score, true);
      if (!accepted && attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
      }
    }
    if (accepted) this.lockAttempt();
  }

  private journalSlice(): BosMoveEvent[] {
    return this.journal.slice();
  }

  private async flushMoves(): Promise<void> {
    if (this.moveEndpointMissing || !this.base) return;
    const from = this.unsentFrom;
    const batch = this.journal.slice(from);
    if (!batch.length) return;
    const body = this.playToken
      ? { playToken: this.playToken, moves: batch }
      : {
          session: this.params.session,
          integrationBaseUrl: this.params.integrationBaseUrl,
          moves: batch,
        };
    try {
      const res = await fetch(`${this.base}/move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.status === 404 || res.status === 405) {
        this.moveEndpointMissing = true;
        return;
      }
      if (res.ok) this.unsentFrom = from + batch.length;
    } catch {
      /* best-effort; journal still attached on /score */
    }
  }

  private async postScore(
    rounded: number,
    finished: boolean,
  ): Promise<{ res: Response; json: { ok?: boolean; closed?: boolean; error?: string; score?: number } }> {
    const journal = this.journalSlice();
    const state = journal.length ? { journal } : undefined;
    // Authoritative: still send finished + journal; score is a client hint only (platform may ignore).
    const body = this.playToken
      ? {
          playToken: this.playToken,
          score: rounded,
          finished,
          ...(state ? { state } : {}),
        }
      : {
          session: this.params.session,
          integrationBaseUrl: this.params.integrationBaseUrl,
          score: rounded,
          finished,
          ...(state ? { state } : {}),
        };
    const res = await fetch(`${this.base}/score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      closed?: boolean;
      error?: string;
      score?: number;
    };
    return { res, json };
  }

  private async send(score: number, finished: boolean): Promise<boolean> {
    this.inFlight = true;
    const rounded = Math.max(0, Math.round(score));
    try {
      if (finished) await this.flushMoves();
      let { res, json } = await this.postScore(rounded, finished);

      if (res.status === 401 && !this.closed) {
        const auth = await this.authorize();
        if (auth.allowed && this.playToken) {
          ({ res, json } = await this.postScore(rounded, finished));
        }
      }

      if (json?.closed || res.status === 409 || res.status === 410) this.closed = true;
      const accepted = res.ok || res.status === 409;
      if (accepted) {
        const reported =
          typeof json?.score === 'number'
            ? json.score
            : this.authoritative
              ? rounded
              : rounded;
        this.notifyParent(reported, finished);
      }
      return accepted;
    } catch {
      return false;
    } finally {
      this.inFlight = false;
    }
  }

  private notifyParent(score: number, finished: boolean): void {
    const targetOrigin = this.params.apiBaseUrl;
    if (!targetOrigin || window.parent === window) return;
    const message = finished
      ? { type: BITBATLE_FINISHED_EVENT, score, finished: true as const }
      : { type: BITBATLE_SCORE_EVENT, score, finished: false as const };
    try {
      window.parent.postMessage(message, targetOrigin);
    } catch {
      /* ignore */
    }
  }
}
