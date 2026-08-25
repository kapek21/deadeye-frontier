import { Container, Graphics, Sprite } from 'pixi.js';
import { assetLoader } from '../assets/AssetLoader';

export class CoverSystem {
  root = new Container();
  private covers: { x: number; y: number; w: number; h: number }[] = [];

  build(width: number, height: number): void {
    this.root.removeChildren();
    this.covers = [];
    const slots = [0.12, 0.28, 0.42, 0.55, 0.68, 0.82];
    for (const s of slots) {
      const x = width * s - 28;
      const y = height * 0.72 - 20;
      this.covers.push({ x, y, w: 56, h: 40 });
    }
  }

  blocks(ax: number, ay: number): boolean {
    return this.covers.some(
      (c) => ax >= c.x && ax <= c.x + c.w && ay >= c.y && ay <= c.y + c.h,
    );
  }
}

export class DestructibleProps {
  root = new Container();
  props: { x: number; y: number; hp: number; view: Container; alive: boolean; r: number }[] = [];

  build(width: number, height: number, biomeId = 'dust-town'): void {
    this.root.removeChildren();
    this.props = [];
    // Training ranges are clean galleries — no street powder kegs
    if (biomeId.startsWith('range-')) return;
    const positions = [
      [0.35, 0.72],
      [0.62, 0.7],
    ];
    const keg =
      assetLoader.biomeLayer(biomeId, 'destructible_powder_keg') ??
      assetLoader.biomeLayer('dust-town', 'destructible_powder_keg') ??
      assetLoader.biomeLayer('canyon', 'destructible_powder_keg');

    for (const [nx, ny] of positions) {
      const view = new Container();
      view.x = width * nx;
      view.y = height * ny;
      if (keg) {
        const s = new Sprite(keg);
        s.anchor.set(0.5, 1);
        s.scale.set(64 / keg.height);
        view.addChild(s);
      } else {
        const g = new Graphics();
        g.circle(0, -18, 18).fill(0x8b1e1e);
        g.circle(0, -26, 4).fill(0xc4a35a);
        view.addChild(g);
      }
      this.root.addChild(view);
      this.props.push({ x: view.x, y: view.y - 20, hp: 1, view, alive: true, r: 28 });
    }
  }

  hitTest(ax: number, ay: number): boolean {
    for (const p of this.props) {
      if (!p.alive) continue;
      if (Math.hypot(ax - p.x, ay - p.y) < p.r) {
        p.alive = false;
        p.view.alpha = 0.25;
        p.view.scale.set(1.25);
        return true;
      }
    }
    return false;
  }
}

export class HazardSystem {
  zones: { x: number; y: number; r: number; ttl: number }[] = [];
  root = new Container();

  update(dt: number): void {
    this.zones = this.zones.filter((z) => {
      z.ttl -= dt;
      return z.ttl > 0;
    });
    this.root.removeChildren();
    for (const z of this.zones) {
      const g = new Graphics();
      g.circle(z.x, z.y, z.r).fill({ color: 0x8b1e1e, alpha: 0.18 + z.ttl * 0.05 });
      this.root.addChild(g);
    }
  }

  add(x: number, y: number, r = 60, ttl = 2): void {
    this.zones.push({ x, y, r, ttl });
  }
}
