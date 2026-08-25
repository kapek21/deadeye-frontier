export class HealthController {
  hp = 3;
  maxHp = 3;

  reset(max = 3): void {
    this.maxHp = max;
    this.hp = max;
  }

  damage(amount = 1): boolean {
    this.hp = Math.max(0, this.hp - amount);
    return this.hp <= 0;
  }

  get alive(): boolean {
    return this.hp > 0;
  }
}
