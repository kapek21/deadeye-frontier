import { useMemo, useState } from 'react';
import { MISSIONS } from '../data/missions';
import { HEROES, HERO_LIST } from '../data/heroes';
import { RANKS, rankLabel } from '../data/meta';
import { gameRuntime } from '../game/GameRuntime';
import type { PlayMode } from '../game/play-mode';
import { RANGE_EXAM_MISSION_IDS } from '../game/campaign';
import { audio } from '../game/AudioSystem';
import { LeaderboardSystem } from '../meta/systems';

interface Props {
  playMode: PlayMode;
  onTournament: () => void;
}

export function MainMenu({ playMode, onTournament }: Props) {
  const [, bump] = useState(0);
  const refresh = () => bump((n) => n + 1);
  const meta = gameRuntime.progression.state;
  const boards = useMemo(() => new LeaderboardSystem(gameRuntime.progression), [meta.leaderboard.length]);
  const top = boards.global().slice(0, 8);
  const hallCount = RANGE_EXAM_MISSION_IDS.length;
  const selected = HEROES[meta.selectedHeroId] ?? HEROES.cole;

  const startExam = () => {
    audio.ui();
    onTournament();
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
          Black Star Bureau exam · {hallCount} halls. Shoot the xeno, spare the props.
        </p>
        <div className="menu-actions">
          <button type="button" className="btn primary" onPointerDown={startExam} onClick={startExam}>
            Start exam — {hallCount} halls
          </button>
          {playMode === 'casual' && (
            <p className="hint">Tylko sale Bureau — inne kontrakty są wyłączone.</p>
          )}
        </div>
      </header>

      <section className="menu-grid">
        <div className="panel">
          <h3>Exam path</h3>
          <ol className="exam-path">
            {RANGE_EXAM_MISSION_IDS.map((id, i) => {
              const m = MISSIONS.find((x) => x.id === id);
              return (
                <li key={id}>
                  <strong>
                    {i + 1}. {m?.name.replace(/^L\d+\s*·\s*/, '') ?? id}
                  </strong>
                  <span>{m?.description}</span>
                </li>
              );
            })}
          </ol>
          <button type="button" className="btn primary block" onClick={startExam}>
            Start full exam
          </button>
        </div>

        <div className="side-stack">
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
            <h3>Frontier board</h3>
            {top.length === 0 ? (
              <p className="hint">No runs yet — clear the exam to post a score.</p>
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
              <span className="hint-desktop">Desktop: aim · click to fire · R reload</span>
              <span className="hint-touch">Phone: drag aim · FIRE</span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
