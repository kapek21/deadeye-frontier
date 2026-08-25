/** AI hooks — behavior currently lives in EnemyEntity state machine. */
export class EnemyAI {
  static threatPriority(threatValue: number, priority: boolean): number {
    return threatValue + (priority ? 10 : 0);
  }
}

export class SniperAI {
  static telegraphMul = 1.2;
}

export class HeavyAI {
  static armorHits = 3;
}

export class HostageAI {
  static civilianOffsetX = -28;
}

export class BossTargetAI {
  static escortRadius = 120;
}
