import type { RankId } from '../types/game';

export const RANKS: { id: RankId; label: string; minScore: number }[] = [
  { id: 'bronze_deputy', label: 'Bronze Deputy', minScore: 0 },
  { id: 'silver_tracker', label: 'Silver Tracker', minScore: 800 },
  { id: 'golden_marshal', label: 'Golden Marshal', minScore: 1500 },
  { id: 'legendary_bounty', label: 'Legendary Bounty Hunter', minScore: 2500 },
  { id: 'deadeye_immortal', label: 'Deadeye Immortal', minScore: 4000 },
];

export function rankForScore(score: number): RankId {
  let rank: RankId = 'bronze_deputy';
  for (const r of RANKS) {
    if (score >= r.minScore) rank = r.id;
  }
  return rank;
}

export function rankLabel(id: RankId): string {
  return RANKS.find((r) => r.id === id)?.label ?? id;
}

export const BIOMES = [
  { id: 'range-bureau', name: 'Bureau Basement Range', palette: { sky: 0x3d2a1a, mid: 0x6b4423, near: 0xc4a35a } },
  { id: 'range-saloon', name: 'Saloon Back Gallery', palette: { sky: 0x4a1810, mid: 0x5c2e1a, near: 0xb91c1c } },
  { id: 'range-mine', name: 'Mine Tunnel Range', palette: { sky: 0x2a2f36, mid: 0x3f3a32, near: 0xfbbf24 } },
  { id: 'range-carnival', name: 'Midnight Carnival Range', palette: { sky: 0x1a2233, mid: 0x3b1f2b, near: 0xe11d48 } },
  { id: 'range-vault', name: 'Black Star Vault', palette: { sky: 0x1c1917, mid: 0x292524, near: 0x84cc16 } },
  { id: 'dust-town', name: 'Dust Town Main Street', palette: { sky: 0xe8d4a8, mid: 0xc4a35a, near: 0x8b5a2b } },
  { id: 'saloon', name: 'Saloon Riot Interior', palette: { sky: 0x3f2a1a, mid: 0x6b4423, near: 0x8b1e1e } },
  { id: 'canyon', name: 'Canyon Pass Ambush', palette: { sky: 0xf2e6c9, mid: 0xc4783a, near: 0x8b4513 } },
  { id: 'train', name: 'Moving Train Assault', palette: { sky: 0x87a7c7, mid: 0x5c4033, near: 0x2a2f36 } },
  { id: 'riverboat', name: 'Riverboat Siege', palette: { sky: 0x6b8cae, mid: 0x4a6741, near: 0x8b6914 } },
  { id: 'mine', name: 'Mine Entrance Standoff', palette: { sky: 0x4a5568, mid: 0x718096, near: 0x2d3748 } },
  { id: 'fort', name: 'Abandoned Fort Defense', palette: { sky: 0xd4c4a8, mid: 0x8b7355, near: 0x5c4033 } },
  { id: 'festival', name: 'Night Festival Raid', palette: { sky: 0x1a2233, mid: 0x8b1e1e, near: 0xc4a35a } },
  { id: 'oil-yard', name: 'Desert Oil Yard', palette: { sky: 0xe8d4a8, mid: 0x2a2f36, near: 0xc45c26 } },
  { id: 'ghost-town', name: 'Ghost Town Finale', palette: { sky: 0x2a2f36, mid: 0x4a5568, near: 0x8b1e1e } },
] as const;
