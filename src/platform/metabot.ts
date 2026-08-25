/**
 * studio.metabot host bridge — dices-2048-3d envelope
 * (READY / PING→PONG / ACK / ROUND_FINISHED) + optional REST finish.
 */

import type { HostCommand, RunMeta } from './types';

const PROTOCOL = 'dices-2048-3d' as const;
const PROTOCOL_VERSION = '0.1.0';
const GAME_VERSION =
  (import.meta.env.VITE_GAME_VERSION as string | undefined)?.trim() || '0.1.0';

interface Envelope {
  protocol: typeof PROTOCOL;
  protocolVersion: string;
  id: string;
  timestamp: number;
  correlationId?: string;
  type: string;
  payload: Record<string, unknown>;
}

interface HostSession {
  sessionToken: string;
  userId: string;
  gameId: string;
  roundId: string;
  apiBaseUrl: string;
}

function trustedOrigins(): string[] {
  const raw = (import.meta.env.VITE_TRUSTED_ORIGINS as string | undefined)?.trim();
  if (raw) return raw.split(',').map((s) => s.trim()).filter(Boolean);
  if (import.meta.env.PROD) return ['https://studio.metabot.pl'];
  return ['*'];
}

export class MetabotBridge {
  private readonly origins = trustedOrigins();
  private parentOrigin: string | null = null;
  private readonly queue: Envelope[] = [];
  private opponent: string | null = null;
  private session: HostSession | null = null;
  private paused = false;
  private finished = false;
  private commandHandler: ((cmd: HostCommand) => void) | null = null;

  start(): void {
    if (typeof window === 'undefined') return;
    window.addEventListener('message', this.onMessage);
    const ready = this.makeEnvelope('READY', {
      game_version: GAME_VERSION,
      capabilities: ['deadeye_frontier', 'sniper', 'telemetry'],
    });
    if (window.parent !== window) {
      window.parent.postMessage(ready, '*');
    }
  }

  stop(): void {
    window.removeEventListener('message', this.onMessage);
  }

  opponentName(): string | null {
    return this.opponent;
  }

  isPaused(): boolean {
    return this.paused;
  }

  hasHostSession(): boolean {
    return this.session !== null;
  }

  setCommandHandler(handler: ((cmd: HostCommand) => void) | null): void {
    this.commandHandler = handler;
  }

  reportFinal(score: number, meta: RunMeta): void {
    if (typeof window === 'undefined' || window.parent === window) return;
    if (this.finished) return;
    this.finished = true;

    const payload = {
      final_score: Math.max(0, Math.round(score)),
      max_tier: Math.max(0, Math.round(meta.maxCombo)),
      merges_count: Math.max(0, Math.round(meta.kills)),
      shots_count: Math.max(0, Math.round(meta.shotsFired)),
      bombs_used: Math.max(0, Math.round(meta.civiliansSaved)),
      duration_ms: Math.max(0, Math.round(meta.durationMs)),
      reason: meta.won ? ('win' as const) : ('game_over' as const),
      civilians_saved: meta.civiliansSaved,
    };

    this.send('ROUND_FINISHED', payload);
    void this.postFinishRest(payload);
  }

  resetRound(): void {
    this.finished = false;
  }

  private async postFinishRest(payload: Record<string, unknown>): Promise<void> {
    const s = this.session;
    if (!s?.apiBaseUrl || !s.roundId) return;
    const base = s.apiBaseUrl.replace(/\/$/, '');
    const urls = [
      `${base}/rounds/${encodeURIComponent(s.roundId)}/finish`,
      `${base}/v1/rounds/${encodeURIComponent(s.roundId)}/finish`,
    ];
    const body = JSON.stringify({
      ...payload,
      anti_cheat: {
        events_count: 0,
        events_hash: '0'.repeat(64),
        client_build: GAME_VERSION,
        rng_seed: 0,
      },
    });
    for (const url of urls) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...(s.sessionToken ? { Authorization: `Bearer ${s.sessionToken}` } : {}),
          },
          body,
        });
        if (res.ok) return;
      } catch {
        /* postMessage is primary */
      }
    }
  }

  private makeEnvelope(
    type: string,
    payload: Record<string, unknown>,
    correlationId?: string,
  ): Envelope {
    return {
      protocol: PROTOCOL,
      protocolVersion: PROTOCOL_VERSION,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      type,
      payload,
      ...(correlationId ? { correlationId } : {}),
    };
  }

  private send(type: string, payload: Record<string, unknown>, correlationId?: string): void {
    const env = this.makeEnvelope(type, payload, correlationId);
    if (this.parentOrigin === null) {
      this.queue.push(env);
      return;
    }
    window.parent.postMessage(env, this.parentOrigin);
  }

  private flush(): void {
    if (this.parentOrigin === null) return;
    for (const env of this.queue) window.parent.postMessage(env, this.parentOrigin);
    this.queue.length = 0;
  }

  private readonly onMessage = (ev: MessageEvent): void => {
    if (!this.origins.includes('*') && !this.origins.includes(ev.origin)) return;
    const msg = ev.data as Partial<Envelope> | null;
    if (!msg || msg.protocol !== PROTOCOL || typeof msg.type !== 'string') return;

    if (msg.type === 'INIT') {
      this.parentOrigin = ev.origin;
      const p = (msg.payload ?? {}) as Record<string, unknown>;
      const opp = p['opponent_name'];
      if (typeof opp === 'string' && opp) this.opponent = opp;
      this.session = {
        sessionToken: typeof p['session_token'] === 'string' ? p['session_token'] : '',
        userId: typeof p['user_id'] === 'string' ? p['user_id'] : '',
        gameId: typeof p['game_id'] === 'string' ? p['game_id'] : 'deadeye-frontier',
        roundId: typeof p['round_id'] === 'string' ? p['round_id'] : '',
        apiBaseUrl: typeof p['api_base_url'] === 'string' ? p['api_base_url'] : '',
      };
      this.paused = false;
      this.finished = false;
      this.flush();
    }

    if (msg.type === 'PAUSE') this.paused = true;
    if (msg.type === 'RESUME') this.paused = false;

    if (msg.type === 'ROUND_START') {
      if (this.session === null) {
        this.send('ACK', { status: 'error', error_code: 'not_initialized' }, msg.id);
        return;
      }
      this.paused = false;
      this.finished = false;
      const p = (msg.payload ?? {}) as Record<string, unknown>;
      const cd = p['countdown_seconds'];
      this.commandHandler?.({
        type: 'ROUND_START',
        countdownSeconds: typeof cd === 'number' ? cd : undefined,
      });
    }

    if (msg.type === 'TERMINATE') {
      this.paused = true;
      const p = (msg.payload ?? {}) as Record<string, unknown>;
      const reason = typeof p['reason'] === 'string' ? p['reason'] : 'round_ended';
      this.commandHandler?.({ type: 'TERMINATE', reason });
    }

    if (msg.type === 'PING') {
      const p = (msg.payload ?? {}) as Record<string, unknown>;
      this.send(
        'PONG',
        { server_time_ms: p['server_time_ms'], received_at_ms: Date.now() },
        msg.id,
      );
    } else if (msg.type !== 'ACK') {
      this.send('ACK', { status: 'ok' }, msg.id);
    }
  };
}
