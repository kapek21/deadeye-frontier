import { Container, Sprite } from 'pixi.js';
import { assetLoader } from '../assets/AssetLoader';

interface Burst {
  root: Container;
  ttl: number;
  frames: string[];
  frameI: number;
  frameT: number;
  sprite: Sprite;
}

/** Sequences pack02/03 VFX SVG stills as short bursts. */
export class VfxController {
  root = new Container();
  private bursts: Burst[] = [];

  play(kind: 'muzzle' | 'hit' | 'explosion' | 'smoke', x: number, y: number, scale = 1): void {
    const frames =
      kind === 'muzzle'
        ? ['muzzle_0', 'muzzle_1', 'muzzle_2', 'muzzle_3']
        : kind === 'hit'
          ? ['hit_impact_0', 'hit_impact_1', 'hit_impact_2']
          : kind === 'explosion'
            ? ['env_explosion_0', 'env_explosion_1', 'env_explosion_2', 'env_explosion_3']
            : ['powder_smoke_0', 'powder_smoke_1', 'powder_smoke_2', 'powder_smoke_3'];

    const first = assetLoader.vfx(frames[0]);
    if (!first) return;

    const sprite = new Sprite(first);
    sprite.anchor.set(0.5);
    sprite.scale.set(scale);
    sprite.x = x;
    sprite.y = y;
    this.root.addChild(sprite);
    this.bursts.push({
      root: sprite,
      ttl: frames.length * 0.05 + 0.05,
      frames,
      frameI: 0,
      frameT: 0,
      sprite,
    });
  }

  update(dt: number): void {
    const remain: Burst[] = [];
    for (const b of this.bursts) {
      b.ttl -= dt;
      b.frameT += dt;
      if (b.frameT >= 0.05) {
        b.frameT = 0;
        b.frameI += 1;
        if (b.frameI < b.frames.length) {
          const tex = assetLoader.vfx(b.frames[b.frameI]);
          if (tex) b.sprite.texture = tex;
        }
      }
      b.sprite.alpha = Math.max(0, b.ttl * 4);
      if (b.ttl > 0) remain.push(b);
      else {
        this.root.removeChild(b.sprite);
        b.sprite.destroy();
      }
    }
    this.bursts = remain;
  }

  clear(): void {
    for (const b of this.bursts) {
      this.root.removeChild(b.sprite);
      b.sprite.destroy();
    }
    this.bursts = [];
  }
}
