import { Container } from 'pixi.js';

export class MovingPlatformSystem {
  root = new Container();
  private platforms: { x: number; y: number; speed: number; amp: number; t: number }[] = [];

  build(trainMode: boolean, width: number, height: number): void {
    this.root.removeChildren();
    this.platforms = [];
    if (!trainMode) return;
    this.platforms.push({ x: width * 0.5, y: height * 0.55, speed: 0.8, amp: 60, t: 0 });
  }

  update(dt: number): void {
    for (const p of this.platforms) {
      p.t += dt * p.speed;
      // visual handled by callers reading offsetX
    }
  }

  offsetX(index = 0): number {
    const p = this.platforms[index];
    if (!p) return 0;
    return Math.sin(p.t) * p.amp;
  }
}
