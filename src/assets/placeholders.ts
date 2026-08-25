import { Graphics, Container, Sprite } from 'pixi.js';
import type { EnemyArchetype } from '../types/game';
import { ENEMIES } from '../data/enemies';
import { BIOMES } from '../data/meta';
import { getRangeHall, isRangeHall } from '../environment/RangeHalls';
import { assetLoader } from './AssetLoader';

const PALETTE = {
  sand: 0xe8d4a8,
  crimson: 0x8b1e1e,
  brass: 0xc4a35a,
  gunmetal: 0x2a2f36,
  indigo: 0x1a2233,
  powder: 0xf2e6c9,
  sage: 0x6b7f5a,
};

/** Procedural fallback enemy when textures missing. */
export function drawEnemyBody(archetype: EnemyArchetype, w = 56, h = 90): Container {
  const cfg = ENEMIES[archetype];
  const root = new Container();
  const g = new Graphics();
  const scale = cfg?.scale ?? 1;
  const bw = w * scale;
  const bh = h * scale;
  const color = cfg?.color ?? 0x8b5a2b;

  if (archetype === 'alien') {
    g.roundRect(-bw * 0.28, bh * 0.3, bw * 0.22, bh * 0.3, 4).fill(0x3f6212);
    g.roundRect(bw * 0.06, bh * 0.3, bw * 0.22, bh * 0.3, 4).fill(0x3f6212);
    g.roundRect(-bw * 0.32, -bh * 0.12, bw * 0.64, bh * 0.5, 10).fill(0x65a30d);
    g.ellipse(0, -bh * 0.38, bw * 0.28, bh * 0.22).fill(0x84cc16);
    g.circle(-bw * 0.1, -bh * 0.4, 4).fill(0x14532d);
    g.circle(bw * 0.1, -bh * 0.4, 4).fill(0x14532d);
    g.roundRect(-bw * 0.42, -bh * 0.55, bw * 0.84, bh * 0.1, 2).fill(PALETTE.gunmetal);
    g.circle(bw * 0.22, -bh * 0.2, 5).fill(0xa3e635);
    root.addChild(g);
    return root;
  }
  if (archetype === 'decoy') {
    g.roundRect(-bw * 0.26, bh * 0.32, bw * 0.2, bh * 0.32, 4).fill(0x5c4033);
    g.roundRect(bw * 0.06, bh * 0.32, bw * 0.2, bh * 0.32, 4).fill(0x5c4033);
    g.roundRect(-bw * 0.32, -bh * 0.1, bw * 0.64, bh * 0.48, 8).fill(0xb45309);
    g.circle(0, -bh * 0.32, bw * 0.2).fill(0xe8c4a0);
    g.roundRect(-bw * 0.38, -bh * 0.48, bw * 0.76, bh * 0.1, 2).fill(0x78716c);
    g.roundRect(-bw * 0.18, -bh * 0.02, bw * 0.36, bh * 0.08, 3).fill(0xfafaf9);
    root.addChild(g);
    return root;
  }

  g.roundRect(-bw * 0.28, bh * 0.35, bw * 0.22, bh * 0.35, 4).fill(PALETTE.gunmetal);
  g.roundRect(bw * 0.06, bh * 0.35, bw * 0.22, bh * 0.35, 4).fill(PALETTE.gunmetal);
  g.roundRect(-bw * 0.35, -bh * 0.15, bw * 0.7, bh * 0.55, 8).fill(color);
  g.circle(0, -bh * 0.32, bw * 0.22).fill(0xe8c4a0);
  g.roundRect(-bw * 0.4, -bh * 0.52, bw * 0.8, bh * 0.1, 2).fill(PALETTE.gunmetal);
  g.roundRect(-bw * 0.22, -bh * 0.62, bw * 0.44, bh * 0.14, 3).fill(color);

  if (archetype === 'bomber') {
    g.circle(bw * 0.38, bh * 0.05, 10).fill(PALETTE.crimson);
    g.rect(bw * 0.35, -bh * 0.05, 4, 12).fill(PALETTE.brass);
  }
  if (archetype === 'shield') {
    g.roundRect(-bw * 0.55, -bh * 0.1, bw * 0.35, bh * 0.55, 4).fill(0x9ca3af);
  }
  if (archetype === 'rooftopSniper') {
    g.rect(bw * 0.2, -bh * 0.2, bw * 0.55, 6).fill(PALETTE.gunmetal);
  }
  if (archetype === 'heavy') {
    g.roundRect(-bw * 0.4, -bh * 0.05, bw * 0.8, bh * 0.4, 6).fill(0x57534e);
  }
  if (archetype === 'boss') {
    g.circle(0, -bh * 0.55, 8).fill(PALETTE.brass);
  }

  root.addChild(g);
  return root;
}

export function drawHeroSilhouette(color: number): Container {
  const root = new Container();
  const tex = assetLoader.heroPose('idle');
  if (tex) {
    const s = new Sprite(tex);
    s.anchor.set(0.5, 0.9);
    s.scale.set(110 / 768);
    root.addChild(s);
    return root;
  }
  const g = new Graphics();
  g.roundRect(-18, 10, 14, 40, 3).fill(PALETTE.gunmetal);
  g.roundRect(4, 10, 14, 40, 3).fill(PALETTE.gunmetal);
  g.roundRect(-22, -20, 44, 40, 6).fill(color);
  g.circle(0, -36, 14).fill(0xe8c4a0);
  g.roundRect(-24, -50, 48, 8, 2).fill(PALETTE.gunmetal);
  g.rect(18, -10, 40, 5).fill(PALETTE.gunmetal);
  root.addChild(g);
  return root;
}

function buildRangeHallLayers(
  biomeId: string,
  width: number,
  height: number,
): { far: Container; mid: Container; near: Container; covers: Container } {
  const hall = getRangeHall(biomeId)!;
  const far = new Container();
  const mid = new Container();
  const near = new Container();
  const covers = new Container();
  const p = hall.palette;

  const key = assetLoader.biomeKeyart(biomeId);
  if (key) {
    const plate = new Sprite(key);
    const scale = Math.max(width / key.width, height / key.height) * 1.02;
    plate.anchor.set(0.5, 0.5);
    plate.scale.set(scale);
    plate.x = width / 2;
    plate.y = height / 2;
    far.addChild(plate);
  } else {
    // Long one-point perspective gallery (MIB bureau / western range)
    const g = new Graphics();
    g.rect(0, 0, width, height).fill(p.dark);

    const vpX = width * 0.5;
    const vpY = height * 0.38;
    // Ceiling taper
    g.moveTo(0, 0)
      .lineTo(width, 0)
      .lineTo(vpX + width * 0.08, vpY)
      .lineTo(vpX - width * 0.08, vpY)
      .fill(p.wall);
    // Floor taper
    g.moveTo(0, height)
      .lineTo(width, height)
      .lineTo(vpX + width * 0.1, vpY + 8)
      .lineTo(vpX - width * 0.1, vpY + 8)
      .fill(p.floor);
    // Side walls
    g.moveTo(0, 0)
      .lineTo(vpX - width * 0.08, vpY)
      .lineTo(vpX - width * 0.1, vpY + 8)
      .lineTo(0, height)
      .fill({ color: p.wall, alpha: 0.85 });
    g.moveTo(width, 0)
      .lineTo(vpX + width * 0.08, vpY)
      .lineTo(vpX + width * 0.1, vpY + 8)
      .lineTo(width, height)
      .fill({ color: p.wall, alpha: 0.7 });

    // Perspective floor boards
    for (let i = 1; i <= 8; i++) {
      const t = i / 9;
      const y = vpY + (height - vpY) * t;
      const half = width * (0.1 + t * 0.4);
      g.moveTo(vpX - half, y)
        .lineTo(vpX + half, y)
        .stroke({ width: 1, color: p.dark, alpha: 0.35 });
    }

    // End wall plate
    g.roundRect(vpX - width * 0.09, vpY - height * 0.12, width * 0.18, height * 0.2, 4).fill({
      color: p.dark,
      alpha: 0.9,
    });
    g.roundRect(vpX - width * 0.09, vpY - height * 0.12, width * 0.18, height * 0.2, 4).stroke({
      width: 2,
      color: p.accent,
      alpha: 0.5,
    });

    far.addChild(g);

    // Target ports (frames) — where aliens / decoys appear
    const frames = new Graphics();
    for (const port of hall.ports) {
      const cx = width * port.nx;
      const by = height * port.ny;
      const ph = height * port.heightFrac;
      const pw = ph * 0.62;
      frames.roundRect(cx - pw / 2, by - ph, pw, ph, 6).fill({ color: 0x0a0806, alpha: 0.75 });
      frames.roundRect(cx - pw / 2, by - ph, pw, ph, 6).stroke({
        width: 3,
        color: p.accent,
        alpha: 0.85,
      });
      // Small lamp over each port
      frames.circle(cx, by - ph - 8, 4).fill({ color: p.lamp, alpha: 0.9 });
    }
    mid.addChild(frames);
  }

  // Vignette / rail at shooter position
  near.addChild(
    new Graphics()
      .rect(0, height * 0.86, width, height * 0.14)
      .fill({ color: 0x050308, alpha: 0.55 }),
  );
  near.addChild(
    new Graphics()
      .moveTo(width * 0.2, height * 0.86)
      .lineTo(width * 0.8, height * 0.86)
      .stroke({ width: 4, color: p.accent, alpha: 0.4 }),
  );

  return { far, mid, near, covers };
}

export function buildBiomeLayers(
  biomeId: string,
  width: number,
  height: number,
): { far: Container; mid: Container; near: Container; covers: Container } {
  if (isRangeHall(biomeId)) {
    return buildRangeHallLayers(biomeId, width, height);
  }

  const biome = BIOMES.find((b) => b.id === biomeId) ?? BIOMES[0];
  const far = new Container();
  const mid = new Container();
  const near = new Container();
  const covers = new Container();

  // Western Sniper style: one painted keyart plate as the diorama (cohesive street)
  const key = assetLoader.biomeKeyart(biomeId);
  if (key) {
    const plate = new Sprite(key);
    const scale = Math.max(width / key.width, height / key.height) * 1.02;
    plate.anchor.set(0.5, 0.5);
    plate.scale.set(scale);
    plate.x = width / 2;
    plate.y = height / 2;
    far.addChild(plate);
  } else {
    far.addChild(new Graphics().rect(0, 0, width, height).fill(biome.palette.sky));
  }

  // Soft bottom shade so characters/props read against the street
  near.addChild(
    new Graphics()
      .rect(0, height * 0.72, width, height * 0.28)
      .fill({ color: 0x0a0806, alpha: 0.18 }),
  );

  // Skip sticker props — keyart already has street dressing; overlays break immersion
  return { far, mid, near, covers };
}

export function drawCrosshair(): Container {
  const root = new Container();
  // Always use a simple Western open-sight — pack04 optic is modern/anachronistic
  const g = new Graphics();
  g.circle(0, 0, 16).stroke({ width: 1.5, color: PALETTE.brass, alpha: 0.75 });
  g.moveTo(-26, 0).lineTo(-8, 0).stroke({ width: 2, color: PALETTE.powder, alpha: 0.9 });
  g.moveTo(8, 0).lineTo(26, 0).stroke({ width: 2, color: PALETTE.powder, alpha: 0.9 });
  g.moveTo(0, -26).lineTo(0, -8).stroke({ width: 2, color: PALETTE.powder, alpha: 0.9 });
  g.moveTo(0, 8).lineTo(0, 26).stroke({ width: 2, color: PALETTE.powder, alpha: 0.9 });
  g.circle(0, 0, 2).fill(PALETTE.crimson);
  root.addChild(g);
  return root;
}

export function drawScopeOverlay(w: number, h: number): Container {
  const root = new Container();
  const g = new Graphics();
  const r = Math.min(w, h) * 0.42;
  const cx = w / 2;
  const cy = h / 2;
  // Heavy tunnel — only the glass window is open
  g.rect(0, 0, w, cy - r).fill({ color: 0x050308, alpha: 0.94 });
  g.rect(0, cy + r, w, h - (cy + r)).fill({ color: 0x050308, alpha: 0.94 });
  g.rect(0, cy - r, cx - r, r * 2).fill({ color: 0x050308, alpha: 0.94 });
  g.rect(cx + r, cy - r, w - (cx + r), r * 2).fill({ color: 0x050308, alpha: 0.94 });
  g.circle(cx, cy, r).stroke({ width: Math.max(22, r * 0.14), color: 0x000000, alpha: 0.65 });
  g.circle(cx, cy, r).stroke({ width: 6, color: 0x16120e, alpha: 1 });

  const reticle = assetLoader.ui('scope_reticle_v1');
  if (reticle) {
    const s = new Sprite(reticle);
    s.anchor.set(0.5);
    s.x = cx;
    s.y = cy;
    s.scale.set((r * 1.92) / Math.max(reticle.width, 1));
    root.addChild(g, s);
  } else {
    const ring = new Graphics();
    ring.moveTo(cx - r * 0.85, cy).lineTo(cx - r * 0.12, cy).stroke({
      width: 1.5,
      color: PALETTE.brass,
      alpha: 0.75,
    });
    ring.moveTo(cx + r * 0.12, cy).lineTo(cx + r * 0.85, cy).stroke({
      width: 1.5,
      color: PALETTE.brass,
      alpha: 0.75,
    });
    ring.moveTo(cx, cy - r * 0.85).lineTo(cx, cy - r * 0.12).stroke({
      width: 1.5,
      color: PALETTE.brass,
      alpha: 0.75,
    });
    ring.moveTo(cx, cy + r * 0.12).lineTo(cx, cy + r * 0.85).stroke({
      width: 1.5,
      color: PALETTE.brass,
      alpha: 0.75,
    });
    ring.circle(cx, cy, 2).fill(PALETTE.crimson);
    root.addChild(g, ring);
  }
  return root;
}

export { PALETTE };
