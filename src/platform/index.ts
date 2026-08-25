import { MetabotBridge } from './metabot';
import type { HostCommand, PlatformMode, RunMeta } from './types';

export type { HostCommand, PlatformMode, RunMeta } from './types';

class PlatformApi {
  readonly mode: PlatformMode;
  readonly embedded: boolean;
  private readonly metabot: MetabotBridge | null;

  constructor() {
    if (typeof window !== 'undefined' && window.parent !== window) {
      this.mode = 'metabot';
      this.embedded = true;
      this.metabot = new MetabotBridge();
      this.metabot.start();
    } else {
      this.mode = 'standalone';
      this.embedded = false;
      this.metabot = null;
    }
  }

  isPaused(): boolean {
    return this.metabot?.isPaused() ?? false;
  }

  reportFinal(score: number, meta: RunMeta): void {
    this.metabot?.reportFinal(score, meta);
  }

  resetRound(): void {
    this.metabot?.resetRound();
  }

  setCommandHandler(handler: ((cmd: HostCommand) => void) | null): void {
    this.metabot?.setCommandHandler(handler);
  }
}

let singleton: PlatformApi | null = null;

export function getPlatform(): PlatformApi {
  if (!singleton) singleton = new PlatformApi();
  return singleton;
}
