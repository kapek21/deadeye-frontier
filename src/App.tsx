import { useCallback, useEffect, useState } from 'react';
import { MainMenu } from './ui/MainMenu';
import { GameCanvas } from './ui/GameCanvas';
import { EndMissionResults } from './ui/EndMissionResults';
import { TutorialOverlay } from './ui/TutorialOverlay';
import { gameRuntime } from './game/GameRuntime';
import { getPlatform } from './platform';
import { detectPlayMode, tournamentMission, type PlayMode } from './game/play-mode';
import type { MissionConfig, ScoreBreakdown } from './types/game';
import './App.css';

type Screen = 'menu' | 'play' | 'results';

export default function App() {
  const platform = getPlatform();
  const [playMode, setPlayMode] = useState<PlayMode>(() => detectPlayMode(platform.embedded));
  const [screen, setScreen] = useState<Screen>('menu');
  const [mission, setMission] = useState<MissionConfig | null>(null);
  const [results, setResults] = useState<ScoreBreakdown | null>(null);
  const [failed, setFailed] = useState<string | undefined>();
  const [showTutorial, setShowTutorial] = useState(
    !platform.embedded && !gameRuntime.progression.state.tutorialSeen,
  );
  const [waitingHost, setWaitingHost] = useState(platform.embedded);

  useEffect(() => {
    setPlayMode(detectPlayMode(platform.embedded));
  }, [platform.embedded]);

  const onPlay = useCallback((m: MissionConfig) => {
    getPlatform().resetRound();
    setMission(m);
    setResults(null);
    setFailed(undefined);
    setWaitingHost(false);
    setScreen('play');
  }, []);

  const startTournament = useCallback(() => {
    setPlayMode('tournament');
    onPlay(tournamentMission());
  }, [onPlay]);

  const onResults = useCallback((r: ScoreBreakdown, fail?: string) => {
    setResults(r);
    setFailed(fail);
    setScreen('results');
    getPlatform().reportFinal(r.total, {
      won: !fail,
      maxCombo: 0,
      kills: 0,
      shotsFired: 0,
      civiliansSaved: fail?.toLowerCase().includes('civilian') ? 0 : 1,
      durationMs: Math.round(r.clearTimeSec * 1000),
    });
  }, []);

  useEffect(() => {
    const p = getPlatform();
    if (!p.embedded) return;
    p.setCommandHandler((cmd) => {
      if (cmd.type === 'ROUND_START') {
        startTournament();
      }
      if (cmd.type === 'TERMINATE') {
        gameRuntime.stopMission();
        setScreen('menu');
        setWaitingHost(true);
      }
    });
    return () => p.setCommandHandler(null);
  }, [startTournament]);

  return (
    <div className="app-root">
      {screen === 'menu' && (
        <>
          {waitingHost ? (
            <div className="host-wait">
              <h1>Deadeye Frontier</h1>
              <p>Gotowy — czekam na ROUND_START ze Studio…</p>
              <button type="button" className="btn-primary" onClick={startTournament}>
                Start lokalny (test)
              </button>
            </div>
          ) : (
            <MainMenu playMode={playMode} onPlay={onPlay} onTournament={startTournament} />
          )}
        </>
      )}
      {screen === 'play' && mission && <GameCanvas mission={mission} onResults={onResults} />}
      {screen === 'results' && results && mission && (
        <div className="results-overlay">
          <EndMissionResults
            results={results}
            failed={failed}
            missionName={mission.name}
            onAgain={() => onPlay(mission)}
            onMenu={() => {
              setScreen('menu');
              if (platform.embedded) setWaitingHost(true);
            }}
          />
        </div>
      )}
      {showTutorial && screen === 'menu' && !waitingHost && (
        <TutorialOverlay onDone={() => setShowTutorial(false)} />
      )}
    </div>
  );
}
