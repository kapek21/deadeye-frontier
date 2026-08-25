#!/usr/bin/env node
/**
 * Atlas build stub for Lovable PNG exports.
 *
 * Drop files into:
 *   public/assets/lovable/heroes/
 *   public/assets/lovable/enemies/
 *   public/assets/lovable/vfx/
 *   public/assets/lovable/ui/
 *   public/assets/lovable/biomes/<id>/
 *
 * Then run: npm run atlases
 *
 * For production packing, plug TexturePacker / free-tex-packer here.
 * This script indexes available PNGs into src/assets/atlas-manifest.json
 * so Pixi can load them once real art arrives.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const lovable = path.join(root, 'public/assets/lovable');
const out = path.join(root, 'src/assets/atlas-manifest.json');

async function walk(dir, prefix = '') {
  const entries = [];
  let list = [];
  try {
    list = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return entries;
  }
  for (const e of list) {
    const rel = path.join(prefix, e.name);
    const full = path.join(dir, e.name);
    if (e.isDirectory()) entries.push(...(await walk(full, rel)));
    else if (/\.(png|svg|webp)$/i.test(e.name)) entries.push(rel.replace(/\\/g, '/'));
  }
  return entries;
}

const files = await walk(lovable);
const manifest = {
  generatedAt: new Date().toISOString(),
  source: 'public/assets/lovable',
  count: files.length,
  files,
  notes:
    files.length === 0
      ? 'No Lovable exports yet — game uses procedural placeholders from src/assets/placeholders.ts'
      : 'Lovable assets detected. Wire these into Pixi Assets.load / spritesheets next.',
};

await fs.writeFile(out, JSON.stringify(manifest, null, 2));
console.log(`Wrote ${out} (${files.length} files)`);
