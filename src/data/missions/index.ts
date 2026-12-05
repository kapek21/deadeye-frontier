import type { MissionConfig } from '../../types/game';

export const MISSIONS: MissionConfig[] = [
  // ── Black Star Bureau — one exam run walks all five halls ──
  {
    id: 'range-01-bureau',
    name: 'L1 · Bureau Basement',
    biome: 'range-bureau',
    missionType: 'range',
    mode: 'diorama',
    targetCount: 6,
    timeParSec: 75,
    supportsLeaderboard: true,
    heroId: 'cole',
    description: 'Tutorial hall. Xenos + clay jugs / balloons. Spare the props.',
    waves: [
      {
        id: 'b1',
        enemies: [
          { archetype: 'alien', slot: 0, depth: 0.55, alienVariant: 'outlaw' },
          { archetype: 'decoy', slot: 2, depth: 0.28, propVariant: 'prop_jug' },
          { archetype: 'alien', slot: 4, depth: 0.55, alienVariant: 'brute' },
        ],
      },
      {
        id: 'b2',
        delayMs: 700,
        enemies: [
          { archetype: 'alien', slot: 1, depth: 0.4, alienVariant: 'brute' },
          { archetype: 'decoy', slot: 3, depth: 0.4, propVariant: 'prop_balloon' },
          { archetype: 'alien', slot: 2, depth: 0.28, priority: true, alienVariant: 'outlaw' },
        ],
      },
    ],
  },
  {
    id: 'range-02-saloon',
    name: 'L2 · Saloon Back Gallery',
    biome: 'range-saloon',
    missionType: 'range',
    mode: 'diorama',
    targetCount: 8,
    timeParSec: 70,
    supportsLeaderboard: true,
    heroId: 'ada',
    description: 'Closer booths. Bottles & jugs as bystanders; faster peeks.',
    waves: [
      {
        id: 's1',
        enemies: [
          { archetype: 'alien', slot: 0, depth: 0.7, alienVariant: 'brute' },
          { archetype: 'decoy', slot: 5, depth: 0.7, propVariant: 'prop_bottle' },
          { archetype: 'alien', slot: 4, depth: 0.48, alienVariant: 'outlaw' },
          { archetype: 'decoy', slot: 2, depth: 0.32, propVariant: 'prop_jug' },
        ],
      },
      {
        id: 's2',
        delayMs: 500,
        enemies: [
          { archetype: 'alien', slot: 1, depth: 0.48, priority: true, alienVariant: 'outlaw' },
          { archetype: 'decoy', slot: 3, depth: 0.32, propVariant: 'prop_can' },
          { archetype: 'alien', slot: 2, depth: 0.32, alienVariant: 'brute' },
          { archetype: 'alien', slot: 5, depth: 0.7, alienVariant: 'outlaw' },
        ],
      },
    ],
  },
  {
    id: 'range-03-mine',
    name: 'L3 · Mine Tunnel',
    biome: 'range-mine',
    missionType: 'range',
    mode: 'diorama',
    targetCount: 9,
    timeParSec: 65,
    supportsLeaderboard: true,
    heroId: 'cole',
    description: 'Dark timber ports. Tin cans + far vanishing-point aliens.',
    waves: [
      {
        id: 'm1',
        enemies: [
          { archetype: 'alien', slot: 0, depth: 0.5, alienVariant: 'outlaw' },
          { archetype: 'decoy', slot: 2, depth: 0.22, propVariant: 'prop_can' },
          { archetype: 'alien', slot: 4, depth: 0.5, alienVariant: 'brute' },
        ],
      },
      {
        id: 'm2',
        delayMs: 400,
        enemies: [
          { archetype: 'decoy', slot: 1, depth: 0.35, propVariant: 'prop_bottle' },
          { archetype: 'alien', slot: 2, depth: 0.22, priority: true, alienVariant: 'brute' },
          { archetype: 'alien', slot: 3, depth: 0.35, alienVariant: 'outlaw' },
          { archetype: 'decoy', slot: 0, depth: 0.5, propVariant: 'prop_jug' },
          { archetype: 'alien', slot: 4, depth: 0.5, alienVariant: 'outlaw' },
        ],
      },
    ],
  },
  {
    id: 'range-04-carnival',
    name: 'L4 · Midnight Carnival',
    biome: 'range-carnival',
    missionType: 'range',
    mode: 'diorama',
    targetCount: 10,
    timeParSec: 70,
    supportsLeaderboard: true,
    heroId: 'nia',
    description: 'Sideshow chaos. Balloons everywhere + double peeks.',
    waves: [
      {
        id: 'c1',
        enemies: [
          { archetype: 'alien', slot: 0, depth: 0.6, alienVariant: 'brute' },
          { archetype: 'alien', slot: 5, depth: 0.72, alienVariant: 'outlaw' },
          { archetype: 'decoy', slot: 2, depth: 0.26, propVariant: 'prop_balloon' },
          { archetype: 'alien', slot: 3, depth: 0.38, alienVariant: 'brute' },
        ],
      },
      {
        id: 'c2',
        delayMs: 350,
        enemies: [
          { archetype: 'decoy', slot: 1, depth: 0.42, propVariant: 'prop_jug' },
          { archetype: 'alien', slot: 4, depth: 0.5, priority: true, alienVariant: 'outlaw' },
          { archetype: 'decoy', slot: 5, depth: 0.72, propVariant: 'prop_can' },
          { archetype: 'alien', slot: 2, depth: 0.26, alienVariant: 'brute' },
          { archetype: 'alien', slot: 0, depth: 0.6, alienVariant: 'outlaw' },
        ],
      },
    ],
  },
  {
    id: 'range-05-vault',
    name: 'L5 · Black Star Vault',
    biome: 'range-vault',
    missionType: 'range',
    mode: 'diorama',
    targetCount: 12,
    timeParSec: 90,
    supportsLeaderboard: true,
    heroId: 'cole',
    description: 'Final exam. Mixed props + xeno brute at the vanishing point.',
    waves: [
      {
        id: 'v1',
        enemies: [
          { archetype: 'alien', slot: 0, depth: 0.55, alienVariant: 'outlaw' },
          { archetype: 'decoy', slot: 1, depth: 0.4, propVariant: 'prop_jug' },
          { archetype: 'alien', slot: 3, depth: 0.4, alienVariant: 'brute' },
          { archetype: 'decoy', slot: 4, depth: 0.55, propVariant: 'prop_bottle' },
        ],
      },
      {
        id: 'v2',
        delayMs: 400,
        enemies: [
          { archetype: 'alien', slot: 1, depth: 0.4, alienVariant: 'brute' },
          { archetype: 'alien', slot: 3, depth: 0.4, alienVariant: 'outlaw' },
          { archetype: 'boss', slot: 2, depth: 0.18, priority: true },
          { archetype: 'decoy', slot: 0, depth: 0.55, propVariant: 'prop_balloon' },
        ],
      },
      {
        id: 'v3',
        delayMs: 500,
        enemies: [
          { archetype: 'alien', slot: 0, depth: 0.55, alienVariant: 'brute' },
          { archetype: 'alien', slot: 4, depth: 0.55, alienVariant: 'outlaw' },
          { archetype: 'decoy', slot: 2, depth: 0.18, propVariant: 'prop_can' },
          { archetype: 'alien', slot: 1, depth: 0.4, priority: true, alienVariant: 'outlaw' },
          { archetype: 'alien', slot: 3, depth: 0.4, alienVariant: 'brute' },
        ],
      },
    ],
  },

  {
    id: 'dust-town-eliminate',
    name: 'Dust Town Sweep',
    biome: 'dust-town',
    missionType: 'eliminate',
    mode: 'diorama',
    targetCount: 8,
    timeParSec: 90,
    supportsLeaderboard: true,
    heroId: 'cole',
    description: 'Clear Main Street. Prioritize Bombers and Rooftop Snipers.',
    waves: [
      {
        id: 'w1',
        enemies: [
          { archetype: 'grunt', slot: 0, depth: 0.55, coverSlot: 'porch_left' },
          { archetype: 'grunt', slot: 2, depth: 0.6, coverSlot: 'barrel_near' },
          { archetype: 'bomber', slot: 4, depth: 0.5, priority: true, coverSlot: 'wagon_right' },
        ],
      },
      {
        id: 'w2',
        delayMs: 800,
        enemies: [
          { archetype: 'shield', slot: 1, depth: 0.45, coverSlot: 'alley_left' },
          {
            archetype: 'rooftopSniper',
            slot: 5,
            depth: 0.25,
            priority: true,
            coverSlot: 'balcony_right',
          },
          { archetype: 'grunt', slot: 3, depth: 0.65, coverSlot: 'window_mid' },
        ],
      },
      {
        id: 'w3',
        delayMs: 600,
        enemies: [
          { archetype: 'bomber', slot: 2, depth: 0.5, priority: true, coverSlot: 'porch_right' },
          { archetype: 'grunt', slot: 6, depth: 0.7, coverSlot: 'balcony_left' },
        ],
      },
    ],
  },
  {
    id: 'dust-town-priority',
    name: 'Powder Priority',
    biome: 'dust-town',
    missionType: 'priority',
    mode: 'diorama',
    targetCount: 3,
    timeParSec: 45,
    supportsLeaderboard: true,
    heroId: 'cole',
    description: 'Eliminate marked priority targets before they ignite the street.',
    waves: [
      {
        id: 'p1',
        enemies: [
          { archetype: 'grunt', slot: 0, depth: 0.6, coverSlot: 'porch_left' },
          { archetype: 'bomber', slot: 3, depth: 0.5, priority: true, coverSlot: 'barrel_near' },
          { archetype: 'grunt', slot: 5, depth: 0.55, coverSlot: 'porch_right' },
          {
            archetype: 'rooftopSniper',
            slot: 6,
            depth: 0.28,
            priority: true,
            coverSlot: 'window_mid',
          },
          { archetype: 'shield', slot: 2, depth: 0.48, coverSlot: 'alley_left' },
          { archetype: 'bomber', slot: 4, depth: 0.52, priority: true, coverSlot: 'wagon_right' },
        ],
      },
    ],
  },
  {
    id: 'saloon-eliminate',
    name: 'Saloon Riot',
    biome: 'saloon',
    missionType: 'eliminate',
    mode: 'diorama',
    targetCount: 7,
    timeParSec: 75,
    supportsLeaderboard: true,
    heroId: 'ada',
    description: 'Close quarters. Watch short peeks from the bar and balcony.',
    waves: [
      {
        id: 's1',
        enemies: [
          { archetype: 'grunt', slot: 1, depth: 0.5 },
          { archetype: 'trickShooter', slot: 3, depth: 0.45 },
          { archetype: 'heavy', slot: 4, depth: 0.55 },
        ],
      },
      {
        id: 's2',
        delayMs: 700,
        enemies: [
          { archetype: 'runner', slot: 0, depth: 0.6 },
          { archetype: 'bomber', slot: 5, depth: 0.48, priority: true },
          { archetype: 'grunt', slot: 2, depth: 0.52 },
          { archetype: 'shield', slot: 6, depth: 0.4 },
        ],
      },
    ],
  },
  {
    id: 'canyon-hostage',
    name: 'Canyon Standoff',
    biome: 'canyon',
    missionType: 'hostage',
    mode: 'diorama',
    targetCount: 1,
    timeParSec: 40,
    supportsLeaderboard: true,
    heroId: 'cole',
    description: 'One clean shot. Do not hit the civilian.',
    waves: [
      {
        id: 'h1',
        enemies: [
          { archetype: 'hostageTaker', slot: 3, depth: 0.45, priority: true },
          { archetype: 'rooftopSniper', slot: 6, depth: 0.22 },
          { archetype: 'grunt', slot: 1, depth: 0.6 },
        ],
      },
    ],
  },
  {
    id: 'fort-defense',
    name: 'Fort Hold',
    biome: 'fort',
    missionType: 'defense',
    mode: 'diorama',
    targetCount: 10,
    timeParSec: 100,
    supportsLeaderboard: true,
    heroId: 'flint',
    description: 'Hold the fort through successive waves.',
    waves: [
      {
        id: 'd1',
        enemies: [
          { archetype: 'grunt', slot: 0, depth: 0.55 },
          { archetype: 'grunt', slot: 2, depth: 0.58 },
          { archetype: 'runner', slot: 4, depth: 0.5 },
        ],
      },
      {
        id: 'd2',
        delayMs: 900,
        enemies: [
          { archetype: 'bomber', slot: 1, depth: 0.48, priority: true },
          { archetype: 'heavy', slot: 3, depth: 0.52 },
          { archetype: 'rooftopSniper', slot: 5, depth: 0.25, priority: true },
        ],
      },
      {
        id: 'd3',
        delayMs: 800,
        enemies: [
          { archetype: 'shield', slot: 2, depth: 0.45 },
          { archetype: 'runner', slot: 6, depth: 0.55 },
          { archetype: 'bomber', slot: 0, depth: 0.5, priority: true },
          { archetype: 'grunt', slot: 4, depth: 0.6 },
        ],
      },
    ],
  },
  {
    id: 'train-moving',
    name: 'Moving Target Contract',
    biome: 'train',
    missionType: 'moving',
    mode: 'diorama',
    targetCount: 1,
    timeParSec: 50,
    supportsLeaderboard: true,
    heroId: 'nia',
    description: 'The bounty rides the train. Pick your moment.',
    waves: [
      {
        id: 'm1',
        enemies: [
          { archetype: 'boss', slot: 3, depth: 0.4, priority: true },
          { archetype: 'grunt', slot: 1, depth: 0.55 },
          { archetype: 'grunt', slot: 5, depth: 0.55 },
          { archetype: 'runner', slot: 6, depth: 0.5 },
        ],
      },
    ],
  },
  {
    id: 'curve-puzzle',
    name: 'Ricochet Alley',
    biome: 'dust-town',
    missionType: 'curve',
    mode: 'diorama',
    targetCount: 3,
    timeParSec: 60,
    supportsLeaderboard: true,
    heroId: 'ada',
    description: 'Bend the bullet around cover to reach Curve Duelists.',
    waves: [
      {
        id: 'c1',
        enemies: [
          {
            archetype: 'curveDuelist',
            slot: 1,
            depth: 0.45,
            priority: true,
            coverSlot: 'porch_left',
          },
          {
            archetype: 'curveDuelist',
            slot: 4,
            depth: 0.42,
            priority: true,
            coverSlot: 'alley_left',
          },
          { archetype: 'shield', slot: 3, depth: 0.5, coverSlot: 'barrel_near' },
          {
            archetype: 'curveDuelist',
            slot: 6,
            depth: 0.4,
            priority: true,
            coverSlot: 'wagon_right',
          },
        ],
      },
    ],
  },
  {
    id: 'dust-advance',
    name: 'Street Push',
    biome: 'dust-town',
    missionType: 'advance',
    mode: 'advance',
    targetCount: 6,
    timeParSec: 80,
    supportsLeaderboard: true,
    heroId: 'nia',
    description: 'Advance cover-to-cover and clear the street.',
    waves: [
      {
        id: 'a1',
        enemies: [
          { archetype: 'grunt', slot: 0, depth: 0.7, coverSlot: 'porch_left' },
          { archetype: 'bomber', slot: 2, depth: 0.65, priority: true, coverSlot: 'barrel_near' },
          { archetype: 'shield', slot: 4, depth: 0.6, coverSlot: 'alley_left' },
        ],
      },
      {
        id: 'a2',
        delayMs: 500,
        enemies: [
          { archetype: 'runner', slot: 1, depth: 0.55, coverSlot: 'wagon_right' },
          {
            archetype: 'rooftopSniper',
            slot: 5,
            depth: 0.35,
            priority: true,
            coverSlot: 'balcony_left',
          },
          { archetype: 'heavy', slot: 3, depth: 0.5, coverSlot: 'porch_right' },
        ],
      },
    ],
  },
  {
    id: 'ghost-finale',
    name: 'Ghost Town Finale',
    biome: 'ghost-town',
    missionType: 'eliminate',
    mode: 'diorama',
    targetCount: 12,
    timeParSec: 120,
    supportsLeaderboard: true,
    heroId: 'cole',
    description: 'Final arena. Boss plus escorts. Mix precision and chaos.',
    waves: [
      {
        id: 'g1',
        enemies: [
          { archetype: 'grunt', slot: 0, depth: 0.6 },
          { archetype: 'grunt', slot: 2, depth: 0.58 },
          { archetype: 'bomber', slot: 4, depth: 0.5, priority: true },
        ],
      },
      {
        id: 'g2',
        delayMs: 700,
        enemies: [
          { archetype: 'shield', slot: 1, depth: 0.45 },
          { archetype: 'rooftopSniper', slot: 5, depth: 0.25, priority: true },
          { archetype: 'runner', slot: 6, depth: 0.55 },
          { archetype: 'heavy', slot: 3, depth: 0.5 },
        ],
      },
      {
        id: 'g3',
        delayMs: 900,
        enemies: [
          { archetype: 'boss', slot: 3, depth: 0.4, priority: true },
          { archetype: 'trickShooter', slot: 0, depth: 0.52 },
          { archetype: 'bomber', slot: 6, depth: 0.48, priority: true },
          { archetype: 'hostageTaker', slot: 5, depth: 0.45 },
        ],
      },
    ],
  },
];

export function getMission(id: string): MissionConfig | undefined {
  return MISSIONS.find((m) => m.id === id);
}
