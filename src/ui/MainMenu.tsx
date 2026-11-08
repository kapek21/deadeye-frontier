import { useMemo, useState } from 'react';
import { MISSIONS } from '../data/missions';
import { HEROES, HERO_LIST } from '../data/heroes';
import { RANKS, rankLabel } from '../data/meta';
import { gameRuntime } from '../game/GameRuntime';
import type { MissionConfig } from '../types/game';
import type { PlayMode } from '../game/play-mode';
import { audio } from '../game/AudioSystem';
import { LeaderboardSystem } from '../meta/systems';

interface Props {
  playMode: PlayMode;
  onPlay: (mission: MissionConfig) => void;
  onTournament: () => void;
}

export function MainMenu({ playMode, onPlay, onTournament }: Props) {
  const [, bump] = useState(0);
  const refresh = () => bump((n) => n + 1);
  const meta = gameRuntime.progression.state;
  const boards = useMemo(() => new LeaderboardSystem(gameRuntime.progression), [meta.leaderboard.length]);
  const top = boards.global().slice(0, 8);
  const featured = MISSIONS.filter((m) =>
    [
      'range-01-bureau',
      'range-02-saloon',
      'range-03-mine',
      'range-04-carnival',
      'range-05-vault',
    ].includes(m.id),
  );
  const selected = HEROES[meta.selectedHeroId] ?? HEROES.cole;

  const play = (m: MissionConfig) => {
    audio.ui();
    onPlay(m);
  };

  const pickHero = (id: string) => {
    gameRuntime.progression.selectHero(id);
    audio.ui();
    refresh();
  };

  return (
    <div className="menu-shell">
      <header className="hero-brand">
        <p className="eyebrow">Wanted Legends</p>
        <h1>Deadeye Frontier</h1>
        <p className="tagline">
          Black Star Bureau exams — shoot the xeno, spare the settler. Climb the Frontier Score.
        </p>
        <div className="menu-actions">
          <button type="button" className="btn primary" onPointerDown={() => { audio.ui(); onTournament(); }} onClick={() => { audio.ui(); onTournament(); }}>
            Tryb turniejowy (MF)
          </button>
          {playMode === 'casual' && (
            <p className="hint">Tryb casual: `?mode=casual` — pełna lista kontraktów poniżej.</p>
          )}
        </div>
      </header>

      <section className="menu-grid">
        <div className="panel">
          <h3>Contracts</h3>
          <ul className="mission-list">
            {MISSIONS.map((m) => (
              <li key={m.id}>
                <button type="button" className="mission-card" onClick={() => play(m)}>
                  <span className="mission-title">{m.name}</span>
                  <span className="mission-meta">
                    {m.missionType} · {m.mode} · par {m.timeParSec}s
                  </span>
                  <span className="mission-desc">{m.description}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="side-stack">
          <div className="panel">
            <h3>Bureau exams</h3>
            {featured.map((m) => (
              <button key={m.id} type="button" className="btn primary block" onClick={() => play(m)}>
                {m.name}
              </button>
            ))}
          </div>

          <div className="panel">
            <h3>Choose legend</h3>
            <p className="hint selected-hero">Riding as {selected.name}</p>
            <ul className="hero-pick">
              {HERO_LIST.map((h) => (
                <li key={h.id}>
                  <button
                    type="button"
                    className={`hero-pick-btn${meta.selectedHeroId === h.id ? ' active' : ''}`}
                    onClick={() => pickHero(h.id)}
                  >
                    <strong>{h.name}</strong>
                    <span>{h.passive}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel">
            <h3>Weekly contracts</h3>
            <ul className="contracts">
              {meta.contracts.map((c) => {
                const pct = Math.min(100, Math.round((c.progress / c.target) * 100));
                const done = c.progress >= c.target;
                return (
                  <li key={c.id} className={done ? 'contract-done' : ''}>
                    <div className="contract-row">
                      <span>{c.label}</span>
                      <strong>
                        {c.progress}/{c.target}
                      </strong>
                    </div>
                    <div className="contract-bar">
                      <i style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="hint meta-stats">
              Kills {meta.totalKills} · Best combo x{meta.bestCombo}
            </p>
          </div>

          <div className="panel">
            <h3>Frontier board</h3>
            {top.length === 0 ? (
              <p className="hint">No runs yet — clear a contract to post a score.</p>
            ) : (
              <ol className="leaderboard">
                {top.map((e, i) => (
                  <li key={`${e.missionId}-${e.at}-${i}`}>
                    <span className="lb-rank">#{i + 1}</span>
                    <span className="lb-score">{e.score}</span>
                    <span className="lb-meta">
                      {e.missionId.replace(/-/g, ' ')} · {rankLabel(e.rank as never)}
                      {e.noDamage ? ' · ND' : ''}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="panel">
            <h3>Ranks</h3>
            <ul className="rank-list">
              {RANKS.map((r) => (
                <li key={r.id}>
                  {r.label} <em>{r.minScore}+</em>
                </li>
              ))}
            </ul>
            <p className="hint">
              <span className="hint-desktop">
                Desktop: mouse aim · hold LMB → zoom → release to fire · or hold Space/RMB + click · R
                reload · E power
              </span>
              <span className="hint-touch">Phone: drag to aim · AIM / FIRE / RELOAD / POWER</span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
