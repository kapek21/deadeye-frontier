import { MetabotBridge } from './metabot';
import { BattleOfSkillsSession, detectBattleOfSkillsLaunch } from './battle-of-skills';
import type { HostCommand, LaunchError, PlatformMode, RunMeta } from './types';

export type { HostCommand, PlatformMode, RunMeta, LaunchError } from './types';

class PlatformApi {
  readonly mode: PlatformMode;
  readonly embedded: boolean;
  private launchErr: LaunchError | null = null;
  private readonly errListeners = new Set<(e: LaunchError) => void>();
  private readonly metabot: MetabotBridge | null = null;
  private readonly bos: BattleOfSkillsSession | null = null;
  private readonly bosParamsMissing: string[] | null = null;
  private opponent: string | null = null;
  private readonly dashboardUrl: string | null;

  constructor() {
    const detection = detectBattleOfSkillsLaunch();
    if (detection.kind === 'launch') {
      this.mode = 'bos';
      this.embedded = true;
      this.bos = new BattleOfSkillsSession(detection.params);
    } else if (detection.kind === 'invalid') {
      this.mode = 'bos';
      this.embedded = true;
      this.bosParamsMissing = detection.missing;
    } else if (typeof window !== 'undefined' && window.parent !== window) {
      this.mode = 'metabot';
      this.embedded = true;
      this.metabot = new MetabotBridge();
      this.metabot.start();
    } else {
      this.mode = 'standalone';
      this.embedded = false;
      this.metabot = null;
    }
    this.dashboardUrl = this.resolveDashboardUrl();
  }

  getDashboardUrl(): string | null {
    return this.dashboardUrl;
  }

  opponentName(): string | null {
    return this.opponent ?? this.metabot?.opponentName() ?? null;
  }

  isPaused(): boolean {
    return this.metabot?.isPaused() ?? false;
  }

  hasHostSession(): boolean {
    return this.metabot?.hasHostSession() ?? false;
  }

  async ready(): Promise<void> {
    if (this.bosParamsMissing) {
      this.fail({
        code: 'missing_launch_params',
        title: 'Brak parametrów startowych',
        message: `Brak: ${this.bosParamsMissing.join(', ')}`,
      });
      throw new Error('missing_launch_params');
    }
    if (this.bos) {
      const auth = await this.bos.authorize();
      if (!auth.allowed) {
        const finished = auth.reason === 'session_finished' || this.bos.isClosed;
        this.fail({
          code: auth.reason ?? 'authorize_failed',
          title: finished ? 'Sesja zakończona' : 'Brak autoryzacji',
          message: finished ? 'Sesja już zakończona.' : 'Autoryzacja BoS nieudana.',
        });
        throw new Error(auth.reason ?? 'authorize_failed');
      }
      if (auth.username) this.opponent = auth.username;
    }
  }

  get attemptLocked(): boolean {
    return this.bos?.attemptLocked ?? false;
  }

  reportPartial(score: number): void {
    this.bos?.reportPartial(score);
  }

  reportFinal(score: number, meta: RunMeta): Promise<boolean> {
    this.metabot?.reportFinal(score, meta);
    if (this.bos) return this.bos.reportFinal(score);
    return Promise.resolve(true);
  }

  recordMove(type: string, payload?: unknown): void {
    this.bos?.recordMove(type, payload);
  }

  resetRound(): void {
    this.metabot?.resetRound();
  }

  setCommandHandler(handler: ((cmd: HostCommand) => void) | null): void {
    this.metabot?.setCommandHandler(handler);
  }

  onLaunchError(cb: (e: LaunchError) => void): () => void {
    this.errListeners.add(cb);
    if (this.launchErr) cb(this.launchErr);
    return () => this.errListeners.delete(cb);
  }

  private fail(e: LaunchError): void {
    this.launchErr = e;
    for (const cb of this.errListeners) cb(e);
  }

  private resolveDashboardUrl(): string | null {
    if (typeof window === 'undefined') return null;
    const q = new URLSearchParams(window.location.search);
    const candidates = [
      q.get('integrationBaseUrl'),
      q.get('integration_base_url'),
      q.get('apiBaseUrl'),
      q.get('api_base_url'),
      q.get('parentOrigin'),
      document.referrer,
    ].filter((v): v is string => Boolean(v && v.trim()));
    for (const raw of candidates) {
      try {
        const u = new URL(raw);
        if (u.protocol === 'http:' || u.protocol === 'https:') {
          return `${u.origin}/app/dashboard`;
        }
      } catch {
        // Skip malformed candidate.
      }
    }
    return this.mode === 'bos' ? 'https://battleofskills.com/app/dashboard' : null;
  }
}

let singleton: PlatformApi | null = null;

export function getPlatform(): PlatformApi {
  if (!singleton) singleton = new PlatformApi();
  return singleton;
}
