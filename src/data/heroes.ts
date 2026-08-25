import type { HeroConfig } from '../types/game';

export const HEROES: Record<string, HeroConfig> = {
  cole: {
    id: 'cole',
    name: 'Marshal Cole Vance',
    title: 'Sharpshooter',
    passive: 'Bonus aim stability',
    aimStability: 1.15,
    scopeSpeed: 1.0,
    comboBonus: 1.0,
    powerCooldownMul: 1.0,
    color: 0x2a2f36,
  },
  ada: {
    id: 'ada',
    name: 'Ada "Longglass" Mercer',
    title: 'Scout',
    passive: 'Faster scope entry, clearer weak points',
    aimStability: 1.0,
    scopeSpeed: 1.35,
    comboBonus: 1.05,
    powerCooldownMul: 1.0,
    color: 0x6b7f5a,
  },
  flint: {
    id: 'flint',
    name: 'Father Flint',
    title: 'Ironclad',
    passive: 'Extra survivability in aggressive missions',
    aimStability: 0.9,
    scopeSpeed: 0.85,
    comboBonus: 0.95,
    powerCooldownMul: 1.1,
    color: 0x44403c,
  },
  nia: {
    id: 'nia',
    name: 'Nia Red Creek',
    title: 'Firebrand',
    passive: 'Better combo score, shorter power cooldowns',
    aimStability: 0.95,
    scopeSpeed: 1.1,
    comboBonus: 1.25,
    powerCooldownMul: 0.8,
    color: 0x8b1e1e,
  },
};

export const HERO_LIST = Object.values(HEROES);
