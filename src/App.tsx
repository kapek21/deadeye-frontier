import { useCallback, useEffect, useRef, useState } from 'react';
import { MainMenu } from './ui/MainMenu';
import { GameCanvas } from './ui/GameCanvas';
import { EndMissionResults } from './ui/EndMissionResults';
import { HallCleared } from './ui/HallCleared';
import { TutorialOverlay } from './ui/TutorialOverlay';
import { gameRuntime } from './game/GameRuntime';
import { getPlatform, type RunMeta } from './platform';
import { detectPlayMode, type PlayMode } from './game/play-mode';
import {
  isRangeExamMission,
  mergeScoreBreakdowns,
  nextRangeExamMission,
  rangeExamMissionAt,
} from './game/campaign';
import type { MissionConfig, ScoreBreakdown } from './types/game';
import './App.css';

type Screen = 'menu' | 'play' | 'hall-clear' | 'results';

function studioCoverActive(): boolean {
  return new URLSearchParams(window.location.search).has('studioCover');
}

export default function App() {
  const platform = getPlatform();
  const [playMode, setPlayMode] = useState<PlayMode>(() => detectPlayMode(platform.embedded));
  const [screen, setScreen] = useState<Screen>('menu');
  const [mission, setMission] = useState<MissionConfig | null>(null);
  const [results, setResults] = useState<ScoreBreakdown | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'ok' | 'error'>('idle');
  const lastFinalRef = useRef<{ score: number; meta: RunMeta } | null>(null);
  const [failed, setFailed] = useState<string | undefined>();
  const [hallParts, setHallParts] = useState<ScoreBreakdown[]>([]);
  const [pendingNext, setPendingNext] = useState<MissionConfig | null>(null);
  const [lastHallScore, setLastHallScore] = useState<ScoreBreakdown | null>(null);
  const [showTutorial, setShowTutorial] = useState(
    !platform.embedded && !studioCoverActive() && !gameRuntime.progression.state.tutorialSeen,
  );
  const [waitingHost, setWaitingHost] = useState(platform.embedded);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const autoAdvanceRef = useRef<number | null>(null);

  const clearAutoAdvance = () => {
    if (autoAdvanceRef.current != null) {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  };

  /** Fresh run — only Bureau exam is playable; always starts at hall 1 (or ?hall=0..4 for QA). */
  const onPlay = useCallback((_m?: MissionConfig) => {
    clearAutoAdvance();
    getPlatform().resetRound();
    const qaHall = Number(new URLSearchParams(window.location.search).get('hall') ?? '0');
    const hallIndex = Number.isFinite(qaHall) ? Math.max(0, Math.min(4, Math.floor(qaHall))) : 0;
    setMission(rangeExamMissionAt(hallIndex));
    setResults(null);
    setFailed(undefined);
    setHallParts([]);
    setPendingNext(null);
    setLastHallScore(null);
    setWaitingHost(false);
    setScreen('play');
  }, []);

  const startTournament = useCallback(() => {
    setPlayMode('tournament');
    onPlay();
  }, [onPlay]);

  const finishRun = useCallback(
    (parts: ScoreBreakdown[], fail?: string) => {
      const merged = mergeScoreBreakdowns(parts);
      setResults(merged);
      setFailed(fail);
      setScreen('results');
      const meta = {
        won: !fail,
        // Best-effort from ScoreBreakdown (full shot/kill counters live in ScoreSystem).
        maxCombo: Math.max(0, Math.round(merged.combo)),
        kills: Math.max(0, Math.round(merged.base / 100)),
        shotsFired: Math.max(
          0,
          merged.accuracy > 0 ? Math.round(merged.base / Math.max(merged.accuracy, 0.05)) : 0,
        ),
        civiliansSaved:
          fail?.toLowerCase().includes('prop') || fail?.toLowerCase().includes('civilian')
            ? 0
            : 1,
        durationMs: Math.round(merged.clearTimeSec * 1000),
      };
      lastFinalRef.current = { score: merged.total, meta };
      if (getPlatform().mode === 'bos') {
        setSaveState('saving');
        void getPlatform()
          .reportFinal(merged.total, meta)
          .then((ok) => setSaveState(ok ? 'ok' : 'error'));
      } else {
        void getPlatform().reportFinal(merged.total, meta);
        setSaveState('idle');
      }
    },
    [],
  );

  const advanceToNextHall = useCallback((next: MissionConfig) => {
    clearAutoAdvance();
    setPendingNext(null);
    setLastHallScore(null);
    setMission(next);
    setScreen('play');
  }, []);

  const onResults = useCallback(
    (r: ScoreBreakdown, fail?: string) => {
      if (!mission) return;

      const inExam = !!mission.campaign || isRangeExamMission(mission.id);
      const parts = [...hallParts, r];

      if (fail || !inExam) {
        setHallParts(parts);
        finishRun(parts, fail);
        return;
      }

      const next = nextRangeExamMission(mission.id);
      if (!next) {
        setHallParts(parts);
        finishRun(parts);
        return;
      }

      // Hall cleared — interstitial, then continue the exam
      setHallParts(parts);
      setLastHallScore(r);
      setPendingNext(next);
      setScreen('hall-clear');

      // Local tournament test: gentle auto-advance; BoS requires an explicit tap
      if (!platform.embedded && playMode === 'tournament') {
        clearAutoAdvance();
        autoAdvanceRef.current = window.setTimeout(() => advanceToNextHall(next), 2800);
      }
    },
    [mission, hallParts, finishRun, platform.embedded, playMode, advanceToNextHall],
  );

  useEffect(() => () => clearAutoAdvance(), []);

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
        setLaunchError(null);
        if (p.mode === 'bos') startTournament();
      })
      .catch((err: unknown) => {
        setWaitingHost(false);
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Nie udało się autoryzować sesji z platformą.';
        setLaunchError(msg === 'authorize_failed' ? 'Brak autoryzacji sesji BoS.' : msg);
      });
  }, [startTournament]);

  useEffect(() => {
    const p = getPlatform();
    if (!p.embedded) return;
    p.setCommandHandler((cmd) => {
      if (cmd.type === 'ROUND_START') {
        startTournament();
      }
      if (cmd.type === 'TERMINATE') {
        clearAutoAdvance();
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

  const runTotal = hallParts.reduce((s, p) => s + p.total, 0);
  const examLabel =
    mission?.campaign != null
      ? `Black Star Exam · ${mission.campaign.total} halls`
      : mission?.name ?? 'Exam';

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
          ) : launchError ? (
            <div className="host-wait">
              <h1>Deadeye Frontier</h1>
              <p>{launchError}</p>
              <p style={{ opacity: 0.75, fontSize: '0.9em' }}>
                Zamknij grę i uruchom ponownie z panelu pojedynku.
              </p>
            </div>
          ) : (
            <MainMenu playMode={playMode} onTournament={startTournament} />
          )}
        </>
      )}
      {screen === 'play' && mission && <GameCanvas mission={mission} onResults={onResults} />}
      {screen === 'hall-clear' && mission && pendingNext && lastHallScore && (
        <HallCleared
          cleared={mission}
          next={pendingNext}
          hallScore={lastHallScore}
          runTotal={runTotal}
          autoContinue={!platform.embedded && playMode === 'tournament'}
          onContinue={() => advanceToNextHall(pendingNext)}
        />
      )}
      {screen === 'results' && results && mission && (
        <div className="results-overlay">
          <EndMissionResults
            results={results}
            failed={failed}
            missionName={examLabel}
            lockReplay={platform.mode === 'bos'}
            saveState={platform.mode === 'bos' ? saveState : 'idle'}
            onRetrySave={() => {
              const last = lastFinalRef.current;
              if (!last) return;
              setSaveState('saving');
              void getPlatform()
                .reportFinal(last.score, last.meta)
                .then((ok) => setSaveState(ok ? 'ok' : 'error'));
            }}
            onReturnToDashboard={() => {
              const url = platform.getDashboardUrl() ?? 'https://battleofskills.com/app/dashboard';
              try {
                if (window.top && window.top !== window) {
                  window.top.location.assign(url);
                  return;
                }
              } catch {
                // Cross-origin window.top access can throw; fallback below.
              }
              window.location.assign(url);
            }}
            onAgain={() => onPlay()}
            onMenu={() => {
              clearAutoAdvance();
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
