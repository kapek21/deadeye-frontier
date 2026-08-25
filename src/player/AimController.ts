export class AimController {
  x = 0.5;
  y = 0.5;
  swayX = 0;
  swayY = 0;
  private t = 0;
  stability = 1;

  setPointer(nx: number, ny: number): void {
    this.x = Math.max(0.02, Math.min(0.98, nx));
    this.y = Math.max(0.02, Math.min(0.98, ny));
  }

  /**
   * Unscoped: clean cursor follow (Western Sniper).
   * Scoped: light glass sway that settles while you hold.
   */
  update(dt: number, scoped: boolean, settle = 0): void {
    this.t += dt;
    if (!scoped) {
      this.swayX = 0;
      this.swayY = 0;
      return;
    }
    const amp = (0.0055 * (1 - settle * 0.85)) / Math.max(0.35, this.stability);
    this.swayX = Math.sin(this.t * 1.9) * amp + Math.sin(this.t * 4.1) * amp * 0.2;
    this.swayY = Math.cos(this.t * 1.6) * amp * 0.85 + Math.cos(this.t * 3.5) * amp * 0.16;
  }

  get aimX(): number {
    return this.x + this.swayX;
  }

  get aimY(): number {
    return this.y + this.swayY;
  }
}
