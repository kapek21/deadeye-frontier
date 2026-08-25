export class WeaponController {
  ammo = 8;
  maxAmmo = 8;
  reloading = false;
  reloadLeft = 0;
  fireCooldown = 0;
  baseInterval = 0.4;
  intervalMul = 1;
  piercing = false;
  ricochet = false;

  update(dt: number): void {
    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.reloading) {
      this.reloadLeft -= dt;
      if (this.reloadLeft <= 0) {
        this.reloading = false;
        this.ammo = this.maxAmmo;
      }
    }
  }

  canFire(): boolean {
    return !this.reloading && this.ammo > 0 && this.fireCooldown <= 0;
  }

  tryFire(): boolean {
    if (!this.canFire()) {
      if (this.ammo <= 0 && !this.reloading) this.startReload();
      return false;
    }
    this.ammo -= 1;
    this.fireCooldown = this.baseInterval * this.intervalMul;
    return true;
  }

  startReload(): void {
    if (this.reloading || this.ammo === this.maxAmmo) return;
    this.reloading = true;
    this.reloadLeft = 1.05 * this.intervalMul;
  }

  consumePierce(): boolean {
    if (!this.piercing) return false;
    this.piercing = false;
    return true;
  }
}
