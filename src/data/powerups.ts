import type { PowerUpConfig } from '../types/game';

export const POWERUPS: Record<string, PowerUpConfig> = {
  focus: {
    id: 'focus',
    name: 'Deadeye Focus',
    type: 'focus',
    durationMs: 4000,
    unlockCondition: 'combo:5',
    description: 'Slow time 3–5s to chain priority kills.',
  },
  pierce: {
    id: 'pierce',
    name: 'Piercing Round',
    type: 'pierce',
    charges: 1,
    unlockCondition: 'focus:ready',
    description: 'Next shot pierces light cover and up to 2 targets.',
  },
  mark: {
    id: 'mark',
    name: 'Marked Targets',
    type: 'mark',
    durationMs: 5000,
    unlockCondition: 'kills:3',
    description: 'Highlight dangerous foes and weak points.',
  },
  reload: {
    id: 'reload',
    name: 'Quick Reload',
    type: 'reload',
    durationMs: 4000,
    unlockCondition: 'combo:4',
    description: 'Shorter fire interval for a few seconds.',
  },
  ricochet: {
    id: 'ricochet',
    name: 'Ricochet Coin',
    type: 'ricochet',
    charges: 1,
    unlockCondition: 'mission:curve',
    description: 'One bounce off a hard surface.',
  },
  stun: {
    id: 'stun',
    name: 'Shock Flask',
    type: 'stun',
    charges: 1,
    unlockCondition: 'kills:5',
    description: 'Stun a small area or flush cover.',
  },
  safety: {
    id: 'safety',
    name: 'Lucky Charm',
    type: 'safety',
    charges: 1,
    unlockCondition: 'noDamage:1',
    description: 'One hit does not end a perfect run.',
  },
  score: {
    id: 'score',
    name: 'Bounty Frenzy',
    type: 'score',
    durationMs: 6000,
    unlockCondition: 'headshots:3',
    description: 'Bonus points for headshots and fast kills.',
  },
};

export const POWERUP_LIST = Object.values(POWERUPS);
