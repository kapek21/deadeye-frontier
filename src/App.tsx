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

function studioCoverActive(): boolean {
  return new URLSearchParams(window.location.search).has('studioCover');
}

export default function App() {
  const platform = getPlatform();
  const [playMode, setPlayMode] = useState<PlayMode>(() => detectPlayMode(platform.embedded));
  const [screen, setScreen] = useState<Screen>('menu');
  const [mission, setMission] = useState<MissionConfig | null>(null);
  const [results, setResults] = useState<ScoreBreakdown | null>(null);
  const [failed, setFailed] = useState<string | undefined>();
  const [showTutorial, setShowTutorial] = useState(
    !platform.embedded && !studioCoverActive() && !gameRuntime.progression.state.tutorialSeen,
  );
  const [waitingHost, setWaitingHost] = useState(platform.embedded);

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
    document.getElementById('boot-overlay')?.classList.add('hidden');
  }, []);

  useEffect(() => {
    setPlayMode(detectPlayMode(platform.embedded));
  }, [platform.embedded]);

  useEffect(() => {
    if (studioCoverActive()) startTournament();
  }, [startTournament]);

  useEffect(() => {
    const p = getPlatform();
    void p
      .ready()
      .then(() => {
        if (p.mode === 'bos') startTournament();
      })
      .catch(() => undefined);
  }, [startTournament]);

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

  useEffect(() => {
    const sync = (): void => {
      const vh = window.visualViewport?.height ?? window.innerHeight;
      document.documentElement.style.setProperty('--app-h', `${Math.round(vh)}px`);
    };
    sync();
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);
    window.visualViewport?.addEventListener('resize', sync);
    window.visualViewport?.addEventListener('scroll', sync);
    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
      window.visualViewport?.removeEventListener('resize', sync);
      window.visualViewport?.removeEventListener('scroll', sync);
    };
  }, []);

  return (
    <div className="app-root">
      {screen === 'menu' && (
        <>
          {waitingHost ? (
            <div className="host-wait">
              <h1>Deadeye Frontier</h1>
              <p>
                {platform.mode === 'bos'
                  ? 'Autoryzacja sesji…'
                  : 'Gotowy — czekam na ROUND_START ze Studio…'}
              </p>
              {platform.mode !== 'bos' && (
                <button type="button" className="btn-primary" onPointerDown={startTournament} onClick={startTournament}>
                  Start lokalny (test)
                </button>
              )}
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
            lockReplay={platform.mode === 'bos'}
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
