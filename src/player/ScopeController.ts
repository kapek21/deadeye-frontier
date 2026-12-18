export class ScopeController {
  scoped = false;
  zoom = 1;
  targetZoom = 1;
  enterSpeed = 1;
  /** 0..1 steadiness while holding the glass. */
  settle = 0;
  private cooldown = 0;
  private holdTime = 0;

  /**
   * ADS magnification. Far diorama / sniper: ~2.5.
   * Close range halls: keep ~1 (no camera shove — peeks are already nearby).
   */
  adsZoom = 2.55;

  setScoped(on: boolean): void {
    if (this.cooldown > 0 && on) return;
    this.scoped = on;
    this.targetZoom = on ? this.adsZoom : 1;
    if (!on) {
      this.holdTime = 0;
      this.settle = 0;
    }
  }

  /** Glass far enough in to commit (forgiving — snappy Western Sniper). */
  get readyToFire(): boolean {
    // Range (adsZoom≈1): scoped flag alone is enough — no wait for pull-in.
    if (this.adsZoom <= 1.15) return this.scoped || this.holdTime >= 0;
    return this.scoped && (this.zoom >= 1.25 || this.holdTime >= 0.08);
  }

  update(dt: number): void {
    if (this.cooldown > 0) this.cooldown -= dt;
    // Snappy pull-in — measure quickly, don't wait forever
    const rate = (this.scoped ? 5.5 : 8) * this.enterSpeed;
    this.zoom += (this.targetZoom - this.zoom) * Math.min(1, rate * dt);

    if (this.scoped) {
      this.holdTime += dt;
      this.settle = Math.min(1, Math.max(0, (this.holdTime - 0.15) / 0.55));
    }
  }

  kick(): void {
    this.cooldown = 0.12;
    this.zoom = Math.max(1, this.zoom - 0.12);
    this.holdTime = 0;
    this.settle = 0;
  }
}
