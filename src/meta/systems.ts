const KEY = 'deadeye_frontier_meta_v1';

export interface LeaderboardEntry {
  missionId: string;
  score: number;
  rank: string;
  accuracy: number;
  headshotRate: number;
  clearTimeSec: number;
  noDamage: boolean;
  at: number;
}

export interface MetaState {
  unlockedHeroes: string[];
  unlockedMissions: string[];
  cosmetics: string[];
  contracts: { id: string; progress: number; target: number; label: string }[];
  leaderboard: LeaderboardEntry[];
  totalKills: number;
  bestCombo: number;
  selectedHeroId: string;
  tutorialSeen: boolean;
}

function defaults(): MetaState {
  return {
    unlockedHeroes: ['cole', 'ada', 'flint', 'nia'],
    unlockedMissions: [
      'dust-town-eliminate',
      'dust-town-priority',
      'saloon-eliminate',
      'canyon-hostage',
      'fort-defense',
      'train-moving',
      'curve-puzzle',
      'dust-advance',
      'ghost-finale',
    ],
    cosmetics: ['scope_classic', 'trail_brass'],
    contracts: [
      { id: 'weekly-hs', progress: 0, target: 20, label: 'Weekly: 20 headshots' },
      { id: 'weekly-nd', progress: 0, target: 3, label: 'Weekly: 3 no-damage clears' },
      { id: 'weekly-combo', progress: 0, target: 8, label: 'Weekly: hit combo x8' },
    ],
    leaderboard: [],
    totalKills: 0,
    bestCombo: 0,
    selectedHeroId: 'cole',
    tutorialSeen: false,
  };
}

export class ProgressionSystem {
  state: MetaState;

  constructor() {
    this.state = load();
  }

  save(): void {
    localStorage.setItem(KEY, JSON.stringify(this.state));
  }

  recordRun(entry: LeaderboardEntry, kills: number, maxCombo: number): void {
    this.state.leaderboard.push(entry);
    this.state.leaderboard.sort((a, b) => b.score - a.score);
    this.state.leaderboard = this.state.leaderboard.slice(0, 50);
    this.state.totalKills += kills;
    this.state.bestCombo = Math.max(this.state.bestCombo, maxCombo);

    const hsGain = Math.round(entry.headshotRate * kills);
    bump(this.state, 'weekly-hs', hsGain);
    if (entry.noDamage) bump(this.state, 'weekly-nd', 1);
    if (maxCombo >= 8) bump(this.state, 'weekly-combo', 1);

    this.save();
  }

  topFor(missionId: string): LeaderboardEntry[] {
    return this.state.leaderboard.filter((e) => e.missionId === missionId).slice(0, 10);
  }

  selectHero(id: string): void {
    if (!this.state.unlockedHeroes.includes(id)) return;
    this.state.selectedHeroId = id;
    this.save();
  }

  markTutorialSeen(): void {
    this.state.tutorialSeen = true;
    this.save();
  }
}

function bump(state: MetaState, id: string, n: number): void {
  const c = state.contracts.find((x) => x.id === id);
  if (c) c.progress = Math.min(c.target, c.progress + n);
}

function load(): MetaState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw) as Partial<MetaState>;
    return { ...defaults(), ...parsed, contracts: parsed.contracts ?? defaults().contracts };
  } catch {
    return defaults();
  }
}

export class LeaderboardSystem {
  constructor(private progression: ProgressionSystem) {}

  global(): LeaderboardEntry[] {
    return [...this.progression.state.leaderboard].sort((a, b) => b.score - a.score);
  }

  noDamage(): LeaderboardEntry[] {
    return this.global().filter((e) => e.noDamage);
  }

  headshotMaster(): LeaderboardEntry[] {
    return this.global().sort((a, b) => b.headshotRate - a.headshotRate);
  }

  fastest(missionId: string): LeaderboardEntry[] {
    return this.progression
      .topFor(missionId)
      .slice()
      .sort((a, b) => a.clearTimeSec - b.clearTimeSec);
  }
}

export class ContractSystem {
  constructor(private progression: ProgressionSystem) {}

  list() {
    return this.progression.state.contracts;
  }
}

export class CosmeticsSystem {
  constructor(private progression: ProgressionSystem) {}

  owned() {
    return this.progression.state.cosmetics;
  }
}
